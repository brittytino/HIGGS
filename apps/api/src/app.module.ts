import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { BullModule } from "@nestjs/bull";
import { AuthModule } from "./auth/auth.module";
import { UserModule } from "./user/user.module";
import { EvidenceModule } from "./evidence/evidence.module";
import { GitHubModule } from "./github/github.module";
import { QueueModule } from "./queue/queue.module";
import { GatewayModule } from "./gateway/gateway.module";
import { AiClientModule } from "./ai-client/ai-client.module";
import { ExperienceModule } from "./experience/experience.module";
import { GenomeModule } from "./genome/genome.module";
import { BenchmarkModule } from "./benchmark/benchmark.module";
import { OrgModule } from "./org/org.module";
import { SimulationModule } from "./simulation/simulation.module";

@Module({
  imports: [
    // ─── Config ─────────────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", ".env.local"],
    }),

    // ─── Bull Queue (Redis) ───────────────────────────────────────────────
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST ?? "localhost",
        port: parseInt(process.env.REDIS_PORT ?? "6379"),
        password: process.env.REDIS_PASSWORD,
      },
    }),

    // ─── Feature Modules ─────────────────────────────────────────────────
    AuthModule,
    UserModule,
    EvidenceModule,
    GitHubModule,
    QueueModule,
    GatewayModule,
    AiClientModule,
    ExperienceModule,
    GenomeModule,
    BenchmarkModule,
    OrgModule,
    SimulationModule,
  ],
})
export class AppModule {}
