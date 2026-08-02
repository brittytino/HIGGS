import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@helix/database";
import { upsertPerson } from "@helix/graph";

@Injectable()
export class UserService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, name: true, mode: true, orgId: true,
        githubUsername: true, githubAvatarUrl: true, githubLastSyncedAt: true,
        createdAt: true, updatedAt: true,
        organization: { select: { id: true, name: true, type: true } },
        _count: { select: { evidenceRecords: true } },
      },
    });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateProfile(userId: string, data: { name?: string }) {
    return prisma.user.update({ where: { id: userId }, data, select: { id: true, name: true, email: true } });
  }

  async switchMode(userId: string, mode: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { mode: mode as "COMPANY" | "STUDENT" | "INSTITUTION_ADMIN" },
      select: { id: true, mode: true },
    });
    // Update Person node in graph
    await upsertPerson({ userId, mode });
    await prisma.auditLog.create({
      data: { userId, action: "MODE_SWITCHED", metadata: { newMode: mode } },
    });
    return user;
  }

  async getEvidenceSummary(userId: string) {
    const summary = await prisma.evidenceRecord.groupBy({
      by: ["status"],
      where: { userId },
      _count: { id: true },
    });
    const byType = await prisma.evidenceRecord.groupBy({
      by: ["sourceType"],
      where: { userId },
      _count: { id: true },
    });
    return { byStatus: summary, byType };
  }
}
