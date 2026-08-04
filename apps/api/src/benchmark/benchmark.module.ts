import { Module } from "@nestjs/common";
import { BenchmarkController } from "./benchmark.controller";
import { BenchmarkService } from "./benchmark.service";
import { AiClientModule } from "../ai-client/ai-client.module";

@Module({
  imports: [AiClientModule],
  controllers: [BenchmarkController],
  providers: [BenchmarkService],
  exports: [BenchmarkService],
})
export class BenchmarkModule {}
