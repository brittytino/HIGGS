import { prisma } from "@higgs/database";

/**
 * HIGGS Industry Benchmark Seed Data — v1
 *
 * Weighted targets for 8 HIGGS competencies across 5 top roles.
 * Scores are out of 100. Weights sum to 1.0 per role.
 * Based on aggregated industry job description analysis.
 */

const benchmarks = [
  {
    roleName: "Software Engineer",
    roleCategory: "SOFTWARE_ENGINEER",
    version: 1,
    participantCount: 0,
    weightedTargets: [
      { competencyName: "Technical_Depth",           targetScore: 80, weight: 0.30 },
      { competencyName: "Systems_Thinking",          targetScore: 72, weight: 0.20 },
      { competencyName: "Problem_Solving",           targetScore: 75, weight: 0.20 },
      { competencyName: "Execution_Capability",      targetScore: 65, weight: 0.12 },
      { competencyName: "Communication",             targetScore: 55, weight: 0.08 },
      { competencyName: "Learning_Adaptability",     targetScore: 60, weight: 0.05 },
      { competencyName: "Leadership_Collaboration",  targetScore: 50, weight: 0.03 },
      { competencyName: "Business_Thinking",         targetScore: 40, weight: 0.02 },
    ],
  },
  {
    roleName: "Data Scientist",
    roleCategory: "DATA_SCIENTIST",
    version: 1,
    participantCount: 0,
    weightedTargets: [
      { competencyName: "Technical_Depth",           targetScore: 82, weight: 0.28 },
      { competencyName: "Problem_Solving",           targetScore: 80, weight: 0.25 },
      { competencyName: "Business_Thinking",         targetScore: 65, weight: 0.15 },
      { competencyName: "Systems_Thinking",          targetScore: 60, weight: 0.12 },
      { competencyName: "Communication",             targetScore: 60, weight: 0.10 },
      { competencyName: "Learning_Adaptability",     targetScore: 65, weight: 0.05 },
      { competencyName: "Execution_Capability",      targetScore: 50, weight: 0.03 },
      { competencyName: "Leadership_Collaboration",  targetScore: 45, weight: 0.02 },
    ],
  },
  {
    roleName: "Product Manager",
    roleCategory: "PRODUCT_MANAGER",
    version: 1,
    participantCount: 0,
    weightedTargets: [
      { competencyName: "Business_Thinking",         targetScore: 85, weight: 0.30 },
      { competencyName: "Communication",             targetScore: 82, weight: 0.25 },
      { competencyName: "Leadership_Collaboration",  targetScore: 78, weight: 0.18 },
      { competencyName: "Problem_Solving",           targetScore: 70, weight: 0.12 },
      { competencyName: "Systems_Thinking",          targetScore: 60, weight: 0.08 },
      { competencyName: "Execution_Capability",      targetScore: 60, weight: 0.04 },
      { competencyName: "Technical_Depth",           targetScore: 45, weight: 0.02 },
      { competencyName: "Learning_Adaptability",     targetScore: 55, weight: 0.01 },
    ],
  },
  {
    roleName: "UX Designer",
    roleCategory: "UX_DESIGNER",
    version: 1,
    participantCount: 0,
    weightedTargets: [
      { competencyName: "Communication",             targetScore: 80, weight: 0.30 },
      { competencyName: "Problem_Solving",           targetScore: 75, weight: 0.25 },
      { competencyName: "Business_Thinking",         targetScore: 65, weight: 0.15 },
      { competencyName: "Execution_Capability",      targetScore: 60, weight: 0.12 },
      { competencyName: "Leadership_Collaboration",  targetScore: 55, weight: 0.08 },
      { competencyName: "Systems_Thinking",          targetScore: 50, weight: 0.05 },
      { competencyName: "Learning_Adaptability",     targetScore: 60, weight: 0.03 },
      { competencyName: "Technical_Depth",           targetScore: 35, weight: 0.02 },
    ],
  },
  {
    roleName: "DevOps Engineer",
    roleCategory: "DEVOPS_ENGINEER",
    version: 1,
    participantCount: 0,
    weightedTargets: [
      { competencyName: "Technical_Depth",           targetScore: 80, weight: 0.28 },
      { competencyName: "Systems_Thinking",          targetScore: 82, weight: 0.25 },
      { competencyName: "Execution_Capability",      targetScore: 78, weight: 0.20 },
      { competencyName: "Problem_Solving",           targetScore: 70, weight: 0.12 },
      { competencyName: "Learning_Adaptability",     targetScore: 65, weight: 0.08 },
      { competencyName: "Communication",             targetScore: 50, weight: 0.04 },
      { competencyName: "Leadership_Collaboration",  targetScore: 45, weight: 0.02 },
      { competencyName: "Business_Thinking",         targetScore: 40, weight: 0.01 },
    ],
  },
];

export async function seedBenchmarks() {
  console.log("🌱 Seeding industry benchmarks...");

  for (const benchmark of benchmarks) {
    await prisma.industryBenchmark.upsert({
      where: {
        roleCategory_version: {
          roleCategory: benchmark.roleCategory,
          version: benchmark.version,
        },
      },
      update: {
        weightedTargets: benchmark.weightedTargets,
        benchmarkUpdatedAt: new Date(),
      },
      create: {
        roleName: benchmark.roleName,
        roleCategory: benchmark.roleCategory,
        version: benchmark.version,
        participantCount: benchmark.participantCount,
        weightedTargets: benchmark.weightedTargets,
      },
    });
    console.log(`  ✅ ${benchmark.roleName}`);
  }

  console.log("🌱 Benchmark seed complete.");
}

// Allow running directly: ts-node benchmark.seed.ts
if (require.main === module) {
  seedBenchmarks()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}
