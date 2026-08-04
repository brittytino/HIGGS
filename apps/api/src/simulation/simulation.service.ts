import { Injectable, NotFoundException, BadRequestException, Logger } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { prisma } from "@higgs/database";
import {
  SIMULATION_SCENARIOS,
  SimulationScenario,
  SimulationStep,
} from "./simulation-scenarios";

export interface SimulationSession {
  id: string;
  scenarioId: string;
  userId: string;
  currentStepId: string;
  choices: Array<{ stepId: string; choiceId: string; timestamp: Date }>;
  completed: boolean;
  startedAt: Date;
  completedAt?: Date;
}

// In-memory session store (use Redis in production)
const sessions = new Map<string, SimulationSession>();

@Injectable()
export class SimulationService {
  private readonly logger = new Logger(SimulationService.name);

  constructor(
    @InjectQueue("evidence-ingestion") private evidenceQueue: Queue
  ) {}

  // ─── List available scenarios ─────────────────────────────────────────────

  listScenarios() {
    return SIMULATION_SCENARIOS.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      targetCompetencies: s.targetCompetencies,
      estimatedMinutes: s.estimatedMinutes,
    }));
  }

  // ─── Start a simulation session ───────────────────────────────────────────

  startScenario(userId: string, scenarioId: string): {
    sessionId: string;
    scenario: Pick<SimulationScenario, "id" | "title" | "description">;
    currentStep: SimulationStep;
  } {
    const scenario = SIMULATION_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) throw new NotFoundException(`Scenario not found: ${scenarioId}`);

    const sessionId = `sim_${userId}_${Date.now()}`;
    const session: SimulationSession = {
      id: sessionId,
      scenarioId,
      userId,
      currentStepId: scenario.startStepId,
      choices: [],
      completed: false,
      startedAt: new Date(),
    };

    sessions.set(sessionId, session);

    const currentStep = scenario.steps[scenario.startStepId];

    return {
      sessionId,
      scenario: { id: scenario.id, title: scenario.title, description: scenario.description },
      currentStep: {
        ...currentStep,
        choices: currentStep.choices.map((c) => ({
          id: c.id,
          text: c.text,
          nextStepId: c.nextStepId,
          // Don't expose feedbackText or skillOutcomes before the choice is made
        })),
      } as SimulationStep,
    };
  }

  // ─── Submit a choice ──────────────────────────────────────────────────────

  async submitChoice(
    sessionId: string,
    userId: string,
    choiceId: string
  ): Promise<{
    feedbackText: string;
    skillOutcomes: Array<{ skillName: string; category: string; demonstratedConfidence: number; rationale: string }>;
    nextStep: SimulationStep | null;
    completed: boolean;
    sessionSummary?: object;
  }> {
    const session = sessions.get(sessionId);
    if (!session) throw new NotFoundException("Simulation session not found or expired");
    if (session.userId !== userId) throw new BadRequestException("Session does not belong to this user");
    if (session.completed) throw new BadRequestException("Session already completed");

    const scenario = SIMULATION_SCENARIOS.find((s) => s.id === session.scenarioId)!;
    const currentStep = scenario.steps[session.currentStepId];
    const choice = currentStep.choices.find((c) => c.id === choiceId);

    if (!choice) throw new NotFoundException(`Choice not found: ${choiceId}`);

    // Record the choice
    session.choices.push({ stepId: session.currentStepId, choiceId, timestamp: new Date() });

    // Move to next step
    const nextStepId = choice.nextStepId;
    const nextStep = nextStepId ? scenario.steps[nextStepId] : null;
    const completed = nextStep === null;

    if (completed) {
      session.completed = true;
      session.completedAt = new Date();
      session.currentStepId = "COMPLETED";

      // Persist simulation as EvidenceNode
      const sessionSummary = await this.persistSimulationEvidence(userId, session, scenario);

      sessions.delete(sessionId); // clean up

      return {
        feedbackText: choice.feedbackText,
        skillOutcomes: choice.skillOutcomes,
        nextStep: null,
        completed: true,
        sessionSummary,
      };
    } else {
      session.currentStepId = nextStepId!;

      return {
        feedbackText: choice.feedbackText,
        skillOutcomes: choice.skillOutcomes,
        nextStep: {
          ...nextStep!,
          // Strip feedbackText and skillOutcomes from choices before sending
          choices: nextStep!.choices.map((c) => ({
            id: c.id,
            text: c.text,
            nextStepId: c.nextStepId,
          })),
        } as SimulationStep,
        completed: false,
      };
    }
  }

  // ─── Persist simulation result as evidence ────────────────────────────────

  private async persistSimulationEvidence(
    userId: string,
    session: SimulationSession,
    scenario: SimulationScenario
  ) {
    // Collect all skill outcomes from all choices made
    const allSkills: Array<{
      skillName: string;
      ontologyRef: string;
      category: string;
      demonstratedConfidence: number;
      rationale: string;
    }> = [];

    for (const choice of session.choices) {
      const step = scenario.steps[choice.stepId];
      const c = step.choices.find((ch) => ch.id === choice.choiceId);
      if (c) allSkills.push(...c.skillOutcomes);
    }

    // Average confidence for duplicate skills (chose wisely on multiple steps)
    const skillMap = new Map<string, { total: number; count: number; entry: typeof allSkills[0] }>();
    for (const s of allSkills) {
      const existing = skillMap.get(s.ontologyRef);
      if (existing) {
        existing.total += s.demonstratedConfidence;
        existing.count++;
      } else {
        skillMap.set(s.ontologyRef, { total: s.demonstratedConfidence, count: 1, entry: s });
      }
    }

    const dedupedSkills = Array.from(skillMap.values()).map((v) => ({
      ...v.entry,
      demonstratedConfidence: Math.round((v.total / v.count) * 100) / 100,
    }));

    // Create EvidenceRecord in Postgres
    const record = await prisma.evidenceRecord.create({
      data: {
        userId,
        sourceType: "EXPERIENCE", // SIMULATION maps to EXPERIENCE in current schema
        status: "PENDING",
        metadata: {
          simulationType: "BRANCHING_SCENARIO",
          scenarioId: scenario.id,
          scenarioTitle: scenario.title,
          choices: session.choices,
          completedAt: session.completedAt?.toISOString(),
          sessionId: session.id,
        },
      },
    });

    // Enqueue for processing (will create EvidenceNode + link skills in Neo4j)
    await this.evidenceQueue.add(
      "process-evidence",
      {
        userId,
        evidenceRecordId: record.id,
        sourceType: "SIMULATION",
        metadata: {
          scenarioId: scenario.id,
          skills: dedupedSkills,
        },
      },
      { attempts: 3, backoff: { type: "exponential", delay: 2000 } }
    );

    this.logger.log(
      `Simulation ${session.id} completed for user ${userId} — ${dedupedSkills.length} skills extracted`
    );

    return {
      evidenceRecordId: record.id,
      skillsExtracted: dedupedSkills.length,
      skills: dedupedSkills,
    };
  }
}
