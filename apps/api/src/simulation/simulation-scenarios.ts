/**
 * HIGGS Live Simulation Scenario Library (Simplified for Hackathon — §6)
 *
 * Predefined branching workplace scenarios where the user's choices are
 * captured as EvidenceNode entries in Neo4j with sourceType: SIMULATION.
 * Each scenario has 2-3 decision points with weighted skill outcomes.
 */

export interface SimulationChoice {
  id: string;
  text: string;
  skillOutcomes: Array<{
    skillName: string;
    ontologyRef: string;
    category: string;
    demonstratedConfidence: number;
    rationale: string;
  }>;
  nextStepId: string | null; // null = end of scenario
  feedbackText: string;      // shown to user after they choose
}

export interface SimulationStep {
  id: string;
  prompt: string;          // the scenario question/situation
  context: string;         // background context shown to user
  choices: SimulationChoice[];
}

export interface SimulationScenario {
  id: string;
  title: string;
  description: string;
  targetCompetencies: string[];
  estimatedMinutes: number;
  steps: Record<string, SimulationStep>; // stepId → step
  startStepId: string;
}

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  // ─── Scenario 1: Production Incident ─────────────────────────────────────
  {
    id: "scenario_prod_incident",
    title: "Production Incident Response",
    description: "Your team's main service is down. Users are seeing errors. You're the on-call engineer.",
    targetCompetencies: ["Problem_Solving", "Execution_Capability", "Communication", "Systems_Thinking"],
    estimatedMinutes: 5,
    startStepId: "s1",
    steps: {
      s1: {
        id: "s1",
        prompt: "Monitoring alerts fire: API error rate is 80%. What's your first action?",
        context: "It's 2am. The service handles 10k requests/min. You have access to logs, metrics, and can deploy.",
        choices: [
          {
            id: "s1_c1",
            text: "Check the recent deployment history and roll back the last deploy immediately",
            skillOutcomes: [
              { skillName: "Incident Management", ontologyRef: "skill:execution:incidents", category: "Execution_Capability", demonstratedConfidence: 0.80, rationale: "Fast, systematic response to production issues" },
              { skillName: "Systems Thinking", ontologyRef: "skill:systems:thinking", category: "Systems_Thinking", demonstratedConfidence: 0.72, rationale: "Recognizing deploy as likely cause" },
            ],
            nextStepId: "s2",
            feedbackText: "Good instinct — recent deployments are the most common cause of incidents. You check and find a deploy happened 20 minutes ago.",
          },
          {
            id: "s1_c2",
            text: "Immediately alert the whole team in Slack, then start investigating",
            skillOutcomes: [
              { skillName: "Communication", ontologyRef: "skill:communication:crisis", category: "Communication", demonstratedConfidence: 0.70, rationale: "Proactive team communication in crises" },
              { skillName: "Leadership", ontologyRef: "skill:leadership:team", category: "Leadership_Collaboration", demonstratedConfidence: 0.65, rationale: "Activating team resources" },
            ],
            nextStepId: "s2",
            feedbackText: "You alert the team. Some are responsive, some are slow. Meanwhile you check logs and find a recent deploy 20 minutes ago.",
          },
          {
            id: "s1_c3",
            text: "Dig into the error logs first to understand what's actually failing",
            skillOutcomes: [
              { skillName: "Debugging", ontologyRef: "skill:problem_solving:debugging", category: "Problem_Solving", demonstratedConfidence: 0.75, rationale: "Evidence-based diagnosis before action" },
              { skillName: "Analytical Thinking", ontologyRef: "skill:problem_solving:analytical", category: "Problem_Solving", demonstratedConfidence: 0.72, rationale: "Investigating root cause before jumping to solutions" },
            ],
            nextStepId: "s2",
            feedbackText: "You analyze logs. Errors point to a database migration that ran with the recent deploy. You have clear evidence of root cause.",
          },
        ],
      },
      s2: {
        id: "s2",
        prompt: "You've identified the likely cause: a bad database migration. How do you communicate this to stakeholders?",
        context: "Engineering VP and Customer Success are asking for an update. The incident has been running for 15 minutes.",
        choices: [
          {
            id: "s2_c1",
            text: "Send a clear, brief status update: 'Root cause identified: database migration. Rollback in progress. ETA 10 mins.'",
            skillOutcomes: [
              { skillName: "Crisis Communication", ontologyRef: "skill:communication:crisis", category: "Communication", demonstratedConfidence: 0.85, rationale: "Clear, concise, action-oriented stakeholder update" },
              { skillName: "Executive Communication", ontologyRef: "skill:communication:executive", category: "Communication", demonstratedConfidence: 0.78, rationale: "Communicating at the right level of detail for leadership" },
            ],
            nextStepId: null,
            feedbackText: "Excellent. Stakeholders appreciate the clarity and ETA. The rollback succeeds in 8 minutes. This is how professional incident communication works.",
          },
          {
            id: "s2_c2",
            text: "Wait until you have a fix before communicating anything — don't alarm people unnecessarily",
            skillOutcomes: [
              { skillName: "Risk Judgment", ontologyRef: "skill:business:risk_judgment", category: "Business_Thinking", demonstratedConfidence: 0.45, rationale: "Delayed communication increases stakeholder anxiety" },
            ],
            nextStepId: null,
            feedbackText: "Stakeholders feel out of the loop and escalate. It's generally better to communicate early with partial information than to go silent during incidents.",
          },
          {
            id: "s2_c3",
            text: "Provide a detailed technical explanation of the migration failure and what you're doing",
            skillOutcomes: [
              { skillName: "Technical Documentation", ontologyRef: "skill:communication:technical_writing", category: "Communication", demonstratedConfidence: 0.65, rationale: "Thorough technical explanation" },
              { skillName: "Transparency", ontologyRef: "skill:communication:transparency", category: "Communication", demonstratedConfidence: 0.62, rationale: "Openness about what happened" },
            ],
            nextStepId: null,
            feedbackText: "The technical detail was useful for engineers but overwhelming for the VP. Tailor communication level to the audience — stakeholders need impact and ETA, not stack traces.",
          },
        ],
      },
    },
  },

  // ─── Scenario 2: Stakeholder Conflict ────────────────────────────────────
  {
    id: "scenario_stakeholder_conflict",
    title: "Competing Priorities Conflict",
    description: "Two senior stakeholders want conflicting features built in the same sprint. You're the tech lead.",
    targetCompetencies: ["Leadership_Collaboration", "Communication", "Business_Thinking", "Problem_Solving"],
    estimatedMinutes: 4,
    startStepId: "s1",
    steps: {
      s1: {
        id: "s1",
        prompt: "Marketing wants a campaign feature by Friday. Engineering leadership wants a critical security patch done first. You have capacity for one. What do you do?",
        context: "Both stakeholders have VP-level authority. The security patch addresses a real vulnerability (medium severity). The campaign launches next Monday.",
        choices: [
          {
            id: "s1_c1",
            text: "Facilitate a meeting with both stakeholders to align on priority using business impact data",
            skillOutcomes: [
              { skillName: "Stakeholder Facilitation", ontologyRef: "skill:leadership:facilitation", category: "Leadership_Collaboration", demonstratedConfidence: 0.82, rationale: "Bringing decision-makers together rather than deciding alone" },
              { skillName: "Business Thinking", ontologyRef: "skill:business:impact_analysis", category: "Business_Thinking", demonstratedConfidence: 0.75, rationale: "Using data to drive decisions" },
            ],
            nextStepId: "s2",
            feedbackText: "Great choice. You set up a 20-minute meeting and present the business case for each option. Both stakeholders appreciate being included in the decision.",
          },
          {
            id: "s1_c2",
            text: "Escalate to your manager and let them decide",
            skillOutcomes: [
              { skillName: "Escalation Judgment", ontologyRef: "skill:leadership:escalation", category: "Leadership_Collaboration", demonstratedConfidence: 0.58, rationale: "Knowing when to escalate is valuable, but this could have been resolved at your level" },
            ],
            nextStepId: "s2",
            feedbackText: "Your manager asks why you didn't facilitate this yourself — it's a trade-off you should be able to mediate. They help resolve it, but it signals a gap in your conflict resolution skill.",
          },
          {
            id: "s1_c3",
            text: "Prioritize the security patch — security always comes first — and inform marketing",
            skillOutcomes: [
              { skillName: "Security Judgment", ontologyRef: "skill:security:judgment", category: "Technical_Depth", demonstratedConfidence: 0.72, rationale: "Sound judgment about security risk" },
              { skillName: "Decisiveness", ontologyRef: "skill:execution:decisiveness", category: "Execution_Capability", demonstratedConfidence: 0.68, rationale: "Making a clear call under pressure" },
            ],
            nextStepId: "s2",
            feedbackText: "Security patch was the right call, but marketing is upset they weren't consulted. The decision was good; the communication process could be improved.",
          },
        ],
      },
      s2: {
        id: "s2",
        prompt: "Priority is agreed: security patch first. How do you ensure the campaign feature doesn't fall through the cracks?",
        context: "The campaign is now scheduled for the following week. Marketing is anxious.",
        choices: [
          {
            id: "s2_c1",
            text: "Add the campaign feature to next sprint immediately and commit to a revised timeline in writing",
            skillOutcomes: [
              { skillName: "Commitment Management", ontologyRef: "skill:execution:commitments", category: "Execution_Capability", demonstratedConfidence: 0.80, rationale: "Turning an agreement into a trackable commitment" },
              { skillName: "Written Communication", ontologyRef: "skill:communication:written", category: "Communication", demonstratedConfidence: 0.72, rationale: "Documenting decisions formally" },
            ],
            nextStepId: null,
            feedbackText: "Perfect. Marketing feels confident, and you have a formal commitment in writing. The campaign launches successfully the following week.",
          },
          {
            id: "s2_c2",
            text: "Verbally reassure marketing and move on — you'll remember to prioritize it",
            skillOutcomes: [
              { skillName: "Follow-through", ontologyRef: "skill:execution:follow_through", category: "Execution_Capability", demonstratedConfidence: 0.45, rationale: "Verbal promises without tracking often slip" },
            ],
            nextStepId: null,
            feedbackText: "Two weeks later, the campaign feature was not in the sprint. Verbal agreements without written confirmation are a common cause of dropped commitments.",
          },
        ],
      },
    },
  },

  // ─── Scenario 3: Architecture Decision ───────────────────────────────────
  {
    id: "scenario_arch_decision",
    title: "Architecture Trade-off Decision",
    description: "You're designing a new feature. Choose between two architectural approaches.",
    targetCompetencies: ["Systems_Thinking", "Technical_Depth", "Problem_Solving", "Communication"],
    estimatedMinutes: 4,
    startStepId: "s1",
    steps: {
      s1: {
        id: "s1",
        prompt: "New feature needs real-time data updates for 50k concurrent users. Do you use WebSockets or polling?",
        context: "Your stack is Node.js + React. Current infra handles 10k concurrent users. Budget for new infra is limited.",
        choices: [
          {
            id: "s1_c1",
            text: "WebSockets — they're purpose-built for real-time, lower bandwidth, better UX",
            skillOutcomes: [
              { skillName: "Distributed Systems", ontologyRef: "skill:systems:distributed", category: "Systems_Thinking", demonstratedConfidence: 0.78, rationale: "Understanding real-time architecture trade-offs" },
              { skillName: "Technical Decision Making", ontologyRef: "skill:engineering:decisions", category: "Technical_Depth", demonstratedConfidence: 0.75, rationale: "Choosing the right tool for the use case" },
            ],
            nextStepId: "s2",
            feedbackText: "Good technical judgment. WebSockets are the right choice here. However, they require stateful connections — you'll need to think about scaling.",
          },
          {
            id: "s1_c2",
            text: "Polling with short intervals — simpler to implement and debug",
            skillOutcomes: [
              { skillName: "Pragmatic Engineering", ontologyRef: "skill:engineering:pragmatic", category: "Execution_Capability", demonstratedConfidence: 0.65, rationale: "Considering implementation complexity" },
              { skillName: "Trade-off Analysis", ontologyRef: "skill:problem_solving:tradeoffs", category: "Problem_Solving", demonstratedConfidence: 0.62, rationale: "Weighing complexity vs. performance" },
            ],
            nextStepId: "s2",
            feedbackText: "Valid for lower scale, but at 50k concurrent users, frequent polling will overwhelm the server and waste bandwidth. WebSockets would be better here.",
          },
        ],
      },
      s2: {
        id: "s2",
        prompt: "Your team isn't familiar with WebSocket scaling. How do you proceed?",
        context: "You have 2 weeks until launch. Three engineers on your team.",
        choices: [
          {
            id: "s2_c1",
            text: "Run a spike: assign one engineer to prototype the WebSocket implementation and test at scale, then decide",
            skillOutcomes: [
              { skillName: "Iterative Development", ontologyRef: "skill:execution:iterative", category: "Execution_Capability", demonstratedConfidence: 0.82, rationale: "De-risking through a time-boxed prototype" },
              { skillName: "Technical Leadership", ontologyRef: "skill:leadership:technical", category: "Leadership_Collaboration", demonstratedConfidence: 0.75, rationale: "Structuring team learning into the plan" },
            ],
            nextStepId: null,
            feedbackText: "Excellent approach. The spike surfaces a scaling issue early, you adjust the design, and the feature ships with confidence.",
          },
          {
            id: "s2_c2",
            text: "Just build it — the team will learn as they go, and we'll fix issues post-launch",
            skillOutcomes: [
              { skillName: "Risk Acceptance", ontologyRef: "skill:business:risk_acceptance", category: "Business_Thinking", demonstratedConfidence: 0.48, rationale: "Moving fast, but risk of post-launch issues" },
            ],
            nextStepId: null,
            feedbackText: "Post-launch, WebSocket connections overwhelm a single server and the feature has outages. Build in risk-reduction steps when using unfamiliar technology.",
          },
        ],
      },
    },
  },
];
