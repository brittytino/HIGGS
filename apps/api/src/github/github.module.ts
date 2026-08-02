import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { GitHubController } from "./github.controller";
import { GitHubService } from "./github.service";

@Module({
  imports: [BullModule.registerQueue({ name: "evidence-ingestion" })],
  controllers: [GitHubController],
  providers: [GitHubService],
  exports: [GitHubService],
})
export class GitHubModule {}
