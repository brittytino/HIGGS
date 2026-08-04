import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { prisma, ExperienceEntry } from "@higgs/database";
import { createEvidenceNode, linkEvidenceToSkills } from "@higgs/graph";
import { CreateExperienceDto } from "./dto/create-experience.dto";
import { UpdateExperienceDto } from "./dto/update-experience.dto";

@Injectable()
export class ExperienceService {
  constructor(
    @InjectQueue("evidence-ingestion") private evidenceQueue: Queue
  ) {}

  // ─── Create Experience ────────────────────────────────────────────────────

  async create(userId: string, dto: CreateExperienceDto): Promise<ExperienceEntry & { jobId?: string }> {
    // 1. Persist in Postgres
    const entry = await prisma.experienceEntry.create({
      data: {
        userId,
        role: dto.role,
        company: dto.company,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        isCurrent: dto.isCurrent ?? false,
        description: dto.description,
        skills: dto.skills ?? [],
      },
    });

    // 2. Create an EvidenceRecord for this experience so it flows through the pipeline
    const record = await prisma.evidenceRecord.create({
      data: {
        userId,
        sourceType: "EXPERIENCE",
        status: "PENDING",
        metadata: {
          experienceEntryId: entry.id,
          role: entry.role,
          company: entry.company,
          skills: entry.skills,
          description: entry.description,
        },
      },
    });

    // 3. Create ExperienceNode in Neo4j immediately (linked to Person)
    await createEvidenceNode({
      userId,
      evidenceRecordId: record.id,
      sourceType: "EXPERIENCE",
      baseConfidence: 0.5, // base confidence for self-reported experience
      extractedFeatures: {
        role: entry.role,
        company: entry.company,
        skills: entry.skills,
        isCurrent: entry.isCurrent,
      },
    });

    // 4. Link skills directly extracted from the experience entry
    if (entry.skills.length > 0) {
      await linkEvidenceToSkills({
        evidenceNodeId: record.id,
        skills: entry.skills.map((skill: string) => ({
          skillName: skill,
          ontologyRef: `skill:experience:${skill.toLowerCase().replace(/\s+/g, "_")}`,
          category: "Execution_Capability",
          demonstratedConfidence: 0.5, // self-reported, lower confidence until corroborated
        })),
      });
    }

    // 5. Enqueue job for AI-enhanced extraction (NER over description, etc.)
    const job = await this.evidenceQueue.add(
      "process-evidence",
      {
        userId,
        evidenceRecordId: record.id,
        sourceType: "EXPERIENCE",
        metadata: {
          experienceEntryId: entry.id,
          role: entry.role,
          company: entry.company,
          description: entry.description,
          skills: entry.skills,
        },
      },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 50,
        removeOnFail: 100,
      }
    );

    // 6. Update EvidenceRecord with job ID and graphNodeId
    await prisma.evidenceRecord.update({
      where: { id: record.id },
      data: {
        jobId: job.id?.toString(),
        graphNodeId: record.id,
      },
    });

    // 7. Update ExperienceEntry with graphNodeId
    await prisma.experienceEntry.update({
      where: { id: entry.id },
      data: { graphNodeId: record.id },
    });

    return { ...entry, jobId: job.id?.toString() };
  }

  // ─── List Experience ──────────────────────────────────────────────────────

  async findAll(userId: string): Promise<ExperienceEntry[]> {
    return prisma.experienceEntry.findMany({
      where: { userId },
      orderBy: [{ isCurrent: "desc" }, { startDate: "desc" }],
    });
  }

  // ─── Get Single Experience ────────────────────────────────────────────────

  async findOne(id: string, userId: string): Promise<ExperienceEntry> {
    const entry = await prisma.experienceEntry.findFirst({
      where: { id, userId },
    });

    if (!entry) throw new NotFoundException("Experience entry not found");
    return entry;
  }

  // ─── Update Experience ────────────────────────────────────────────────────

  async update(id: string, userId: string, dto: UpdateExperienceDto): Promise<ExperienceEntry> {
    // Ensure ownership
    await this.findOne(id, userId);

    const updated = await prisma.experienceEntry.update({
      where: { id },
      data: {
        ...(dto.role && { role: dto.role }),
        ...(dto.company && { company: dto.company }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate !== undefined && { endDate: dto.endDate ? new Date(dto.endDate) : null }),
        ...(dto.isCurrent !== undefined && { isCurrent: dto.isCurrent }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.skills && { skills: dto.skills }),
      },
    });

    // Re-enqueue for re-extraction if description or skills changed
    if (dto.description || dto.skills) {
      const record = await prisma.evidenceRecord.findFirst({
        where: { userId, metadata: { path: ["experienceEntryId"], equals: id } },
      });

      if (record) {
        await this.evidenceQueue.add("process-evidence", {
          userId,
          evidenceRecordId: record.id,
          sourceType: "EXPERIENCE",
          metadata: {
            experienceEntryId: updated.id,
            role: updated.role,
            company: updated.company,
            description: updated.description,
            skills: updated.skills,
          },
        });
      }
    }

    return updated;
  }

  // ─── Delete Experience ────────────────────────────────────────────────────

  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    // Ensure ownership
    await this.findOne(id, userId);

    await prisma.experienceEntry.delete({ where: { id } });

    // Note: Neo4j evidence node is intentionally preserved for provenance history.
    // The experience entry deletion only removes the Postgres record.
    // A background cleanup job can optionally archive the graph node.

    return { success: true };
  }
}
