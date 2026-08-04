import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { GitHubController } from "./github.controller";
import { GitHubService } from "./github.service";
import { GatewayModule } from "../gateway/gateway.module";

@Module({
  imports: [
    BullModule.registerQueue({ name: "evidence-ingestion" }),
    GatewayModule, // needed for per-repo WebSocket streaming
  ],
  controllers: [GitHubController],
  providers: [GitHubService],
  exports: [GitHubService],
})
export class GitHubModule {}
