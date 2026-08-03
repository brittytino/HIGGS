import { Injectable, ForbiddenException, NotFoundException, Logger } from "@nestjs/common";
import { prisma } from "@higgs/database";
import { getCapabilityGenome } from "@higgs/graph";
import { HIGGS_COMPETENCIES } from "@higgs/types";

@Injectable()
export class OrgService {
  private readonly logger = new Logger(OrgService.name);

  // ─── Guard: ensure requester has org-level access ─────────────────────────

  private async getOrgIdForRequester(requesterId: string): Promise<string> {
    const requester = await prisma.user.findUnique({
      where: { id: requesterId },
      select: { mode: true, orgId: true },
    });

    if (!requester) throw new NotFoundException("User not found");
    if (requester.mode === "STUDENT") {
      throw new ForbiddenException("Only Company or Institution admins can access org views");
    }
    if (!requester.orgId) {
      throw new ForbiddenException("User is not part of an organization");
    }

    return requester.orgId;
  }

  // ─── Workforce Capability Heatmap (Company Mode — §4.1) ──────────────────

  /**
   * Returns a competency × member matrix for the heatmap visualization.
   * Each cell contains the average GNN score for that competency across all org members.
   *
   * Structure: { members: [...], competencies: [...], heatmap: number[][] }
   * Row = member, Column = competency, Value = gnnScore (0–100)
   */
  async getWorkforceHeatmap(requesterId: string) {
    const orgId = await this.getOrgIdForRequester(requesterId);

    // Get all users in the org
    const members = await prisma.user.findMany({
      where: { orgId, mode: { not: "INSTITUTION_ADMIN" } },
      select: { id: true, name: true, email: true, mode: true, githubUsername: true },
    });

    if (members.length === 0) {
      return { orgId, members: [], competencies: HIGGS_COMPETENCIES, heatmap: [], aggregates: {} };
    }

    // Fetch genome for each member (from Neo4j)
    const memberGenomes = await Promise.allSettled(
      members.map(async (m: { id: string }) => {
        try {
          const competencies = await getCapabilityGenome(m.id);
          return { userId: m.id, competencies };
        } catch {
          return { userId: m.id, competencies: [] };
        }
      })
    );

    // Build heatmap matrix
    const heatmap: number[][] = [];
    const scoreMap: Record<string, number[]> = {};

    HIGGS_COMPETENCIES.forEach((c) => { scoreMap[c] = []; });

    for (let i = 0; i < members.length; i++) {
      const genomeResult = memberGenomes[i];
      const genome = genomeResult.status === "fulfilled" ? genomeResult.value : null;
      const row: number[] = [];

      for (const comp of HIGGS_COMPETENCIES) {
        const found = genome?.competencies.find(
          (c: { competency: { competencyName: string; gnnScore: number } }) =>
            c.competency.competencyName === comp
        );
        const score = found?.competency.gnnScore ?? 0;
        row.push(score);
        scoreMap[comp].push(score);
      }

      heatmap.push(row);
    }

    // Compute aggregate stats per competency
    const aggregates: Record<string, { avg: number; min: number; max: number; gap: number }> = {};
    for (const comp of HIGGS_COMPETENCIES) {
      const scores = scoreMap[comp].filter((s) => s > 0);
      const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      const min = scores.length > 0 ? Math.min(...scores) : 0;
      const max = scores.length > 0 ? Math.max(...scores) : 0;
      aggregates[comp] = {
        avg: Math.round(avg * 10) / 10,
        min,
        max,
        gap: Math.round((max - avg) * 10) / 10, // gap between best and average
      };
    }

    return {
      orgId,
      members: members.map((m: Record<string, unknown>, i: number) => ({ ...m, rowIndex: i })),
      competencies: HIGGS_COMPETENCIES,
      heatmap,
      aggregates,
      generatedAt: new Date(),
    };
  }

  // ─── Cohort Dashboard (Institution Mode — §4.2) ───────────────────────────

  /**
   * Returns aggregate competency trends for all students in a cohort.
   * Used by institution admins for curriculum feedback.
   */
  async getCohortDashboard(requesterId: string) {
    const orgId = await this.getOrgIdForRequester(requesterId);

    // For institutions: students are in STUDENT mode
    const students = await prisma.user.findMany({
      where: { orgId, mode: "STUDENT" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { evidenceRecords: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    if (students.length === 0) {
      return {
        orgId,
        studentCount: 0,
        competencyTrends: {},
        topStudents: [],
        generatedAt: new Date(),
      };
    }

    // Fetch genomes for all students
    const studentGenomes = await Promise.allSettled(
      students.map(async (s: { id: string }) => {
        const competencies = await getCapabilityGenome(s.id);
        return { userId: s.id, competencies };
      })
    );

    // Compute per-competency aggregates
    const scoreMap: Record<string, number[]> = {};
    HIGGS_COMPETENCIES.forEach((c) => { scoreMap[c] = []; });

    const studentSummaries: Array<{
      id: string;
      name: string | null;
      email: string;
      evidenceCount: number;
      overallScore: number;
    }> = [];

    for (let i = 0; i < students.length; i++) {
      const genomeResult = studentGenomes[i];
      const genome = genomeResult.status === "fulfilled" ? genomeResult.value : null;
      let overallScore = 0;

      for (const comp of HIGGS_COMPETENCIES) {
        const found = genome?.competencies.find(
          (c: { competency: { competencyName: string; gnnScore: number } }) =>
            c.competency.competencyName === comp
        );
        const score = found?.competency.gnnScore ?? 0;
        scoreMap[comp].push(score);
        overallScore += score;
      }

      studentSummaries.push({
        id: students[i].id,
        name: students[i].name,
        email: students[i].email,
        evidenceCount: students[i]._count.evidenceRecords,
        overallScore: Math.round(overallScore / HIGGS_COMPETENCIES.length),
      });
    }

    // Competency trends (sorted by weakest average — curriculum feedback)
    const competencyTrends: Record<string, { avg: number; weak: boolean; studentCount: number }> = {};
    for (const comp of HIGGS_COMPETENCIES) {
      const scores = scoreMap[comp].filter((s) => s > 0);
      const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      competencyTrends[comp] = {
        avg: Math.round(avg * 10) / 10,
        weak: avg < 50, // flag as weak if cohort average < 50
        studentCount: scores.length,
      };
    }

    return {
      orgId,
      studentCount: students.length,
      competencyTrends,
      topStudents: studentSummaries
        .sort((a, b) => b.overallScore - a.overallScore)
        .slice(0, 10),
      allStudents: studentSummaries,
      generatedAt: new Date(),
    };
  }

  // ─── Org info ─────────────────────────────────────────────────────────────

  async getOrgInfo(requesterId: string) {
    const orgId = await this.getOrgIdForRequester(requesterId);
    const org = await prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        _count: { select: { users: true } },
      },
    });
    if (!org) throw new NotFoundException("Organization not found");
    return org;
  }
}
