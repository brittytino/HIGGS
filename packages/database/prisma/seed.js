"use strict";
/**
 * HIGGS Demo Seed Script
 * ---------------------
 * Creates a demo user with realistic evidence records and audit logs
 * so the frontend looks populated during development/testing.
 *
 * Run with:
 *   pnpm --filter @higgs/database seed
 *   or: npx tsx packages/database/prisma/seed.ts
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
const DEMO_EMAIL = "demo@higgs.ai";
const DEMO_PASSWORD = "higgs@Demo123!";
const DEMO_NAME = "Alex Mercer";
async function main() {
    console.log("🌱 Seeding HIGGS demo data...\n");
    // ── 1. Upsert demo user ────────────────────────────────────────────────────
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
    const user = await prisma.user.upsert({
        where: { email: DEMO_EMAIL },
        update: { passwordHash, name: DEMO_NAME },
        create: {
            email: DEMO_EMAIL,
            name: DEMO_NAME,
            passwordHash,
            mode: "STUDENT",
            githubUsername: "alexmercer-dev",
        },
    });
    console.log(`✅ Demo user: ${user.email} (id: ${user.id})`);
    console.log(`   Password: ${DEMO_PASSWORD}\n`);
    // ── 2. Clear existing evidence for this user (idempotent) ─────────────────
    await prisma.evidenceRecord.deleteMany({ where: { userId: user.id } });
    await prisma.auditLog.deleteMany({ where: { userId: user.id } });
    // ── 3. Create realistic evidence records ──────────────────────────────────
    const evidenceData = [
        {
            sourceType: "GITHUB",
            status: "COMPLETED",
            metadata: {
                repoName: "awesome-portfolio",
                stars: 42,
                language: "TypeScript",
                commits: 156,
                topics: ["react", "nextjs", "typescript"],
            },
            cloudinaryUrl: undefined,
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h ago
        },
        {
            sourceType: "CLOUDINARY_FILE",
            status: "COMPLETED",
            metadata: {
                filename: "Alex_Mercer_Resume.pdf",
                mimeType: "application/pdf",
                size: 124800,
                extractedSkills: ["React", "TypeScript", "Node.js", "AWS"],
            },
            cloudinaryUrl: "https://res.cloudinary.com/demo/raw/upload/v1/resumes/alex_resume.pdf",
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        },
        {
            sourceType: "CERTIFICATION",
            status: "COMPLETED",
            metadata: {
                filename: "AWS-SAA-Certificate.pdf",
                certificationName: "AWS Solutions Architect – Associate",
                issuer: "Amazon Web Services",
                issuedAt: "2024-03-15",
            },
            cloudinaryUrl: "https://res.cloudinary.com/demo/raw/upload/v1/certs/aws_saa.pdf",
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        },
        {
            sourceType: "PROJECT_DOC",
            status: "COMPLETED",
            metadata: {
                filename: "Ecommerce_Architecture.pdf",
                projectName: "E-commerce Platform",
                techStack: ["Next.js", "NestJS", "PostgreSQL", "Redis"],
                description: "Full-stack e-commerce platform with microservices architecture",
            },
            cloudinaryUrl: "https://res.cloudinary.com/demo/raw/upload/v1/projects/ecommerce.pdf",
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        },
        {
            sourceType: "GITHUB",
            status: "COMPLETED",
            metadata: {
                repoName: "ml-experiments",
                stars: 12,
                language: "Python",
                commits: 48,
                topics: ["machine-learning", "pytorch", "nlp"],
            },
            cloudinaryUrl: undefined,
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        },
        {
            sourceType: "GITHUB",
            status: "COMPLETED",
            metadata: {
                repoName: "higgs-clone-project",
                stars: 5,
                language: "TypeScript",
                commits: 32,
                topics: ["nestjs", "graphql", "postgresql"],
            },
            cloudinaryUrl: undefined,
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
        {
            sourceType: "CLOUDINARY_FILE",
            status: "COMPLETED",
            metadata: {
                filename: "Google-Cloud-Certificate.pdf",
                certificationName: "Google Cloud Associate Cloud Engineer",
                issuer: "Google",
                issuedAt: "2024-01-20",
            },
            cloudinaryUrl: "https://res.cloudinary.com/demo/raw/upload/v1/certs/gcp_ace.pdf",
            createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        },
        {
            sourceType: "CLOUDINARY_FILE",
            status: "PROCESSING",
            metadata: {
                filename: "System_Design_Notes.pdf",
                mimeType: "application/pdf",
                size: 89600,
            },
            cloudinaryUrl: "https://res.cloudinary.com/demo/raw/upload/v1/docs/system_design.pdf",
            createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
        },
    ];
    const evidence = await prisma.$transaction(evidenceData.map((d) => prisma.evidenceRecord.create({
        data: {
            userId: user.id,
            sourceType: d.sourceType,
            status: d.status,
            cloudinaryUrl: d.cloudinaryUrl,
            metadata: d.metadata,
            createdAt: d.createdAt,
            updatedAt: d.createdAt,
        },
    })));
    console.log(`✅ Created ${evidence.length} evidence records`);
    // ── 4. Create experience entries ──────────────────────────────────────────
    await prisma.experienceEntry.deleteMany({ where: { userId: user.id } });
    await prisma.experienceEntry.createMany({
        data: [
            {
                userId: user.id,
                role: "Frontend Developer Intern",
                company: "TechStart Labs",
                startDate: new Date("2023-06-01"),
                endDate: new Date("2023-12-31"),
                isCurrent: false,
                description: "Built React components and integrated REST APIs for B2B SaaS product.",
                skills: ["React", "TypeScript", "REST APIs", "Git"],
            },
            {
                userId: user.id,
                role: "Junior Full-Stack Engineer",
                company: "WebDev Agency",
                startDate: new Date("2024-01-15"),
                endDate: undefined,
                isCurrent: true,
                description: "Developing full-stack features with Next.js and NestJS for client projects.",
                skills: ["Next.js", "NestJS", "PostgreSQL", "Docker", "AWS"],
            },
        ],
    });
    console.log(`✅ Created 2 experience entries`);
    // ── 5. Create audit logs ───────────────────────────────────────────────────
    const auditData = [
        {
            action: "GITHUB_CONNECTED",
            metadata: { username: "alexmercer-dev", repos: 12 },
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
            action: "EVIDENCE_UPLOADED",
            metadata: { filename: "Alex_Mercer_Resume.pdf", sourceType: "CLOUDINARY_FILE" },
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
            action: "CERTIFICATE_ADDED",
            metadata: { name: "AWS Solutions Architect – Associate", filename: "AWS-SAA-Certificate.pdf" },
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
            action: "EVIDENCE_PROCESSED",
            metadata: { evidenceId: evidence[0].id, sourceType: "GITHUB", status: "COMPLETED" },
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
            action: "GENOME_RECOMPUTED",
            metadata: { version: 2, competenciesCount: 7 },
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        },
    ];
    await prisma.$transaction(auditData.map((d) => prisma.auditLog.create({
        data: {
            userId: user.id,
            action: d.action,
            metadata: d.metadata,
            createdAt: d.createdAt,
        },
    })));
    console.log(`✅ Created ${auditData.length} audit log entries`);
    // ── Done ──────────────────────────────────────────────────────────────────
    console.log("\n🎉 Seed complete! Login credentials:");
    console.log(`   Email:    ${DEMO_EMAIL}`);
    console.log(`   Password: ${DEMO_PASSWORD}`);
    console.log("\n   Visit: http://localhost:3000/sign-in\n");
}
main()
    .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
