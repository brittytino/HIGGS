import { Module } from "@nestjs/common";
import { GenomeController } from "./genome.controller";
import { GenomeService } from "./genome.service";
import { AiClientModule } from "../ai-client/ai-client.module";

@Module({
  imports: [AiClientModule],
  controllers: [GenomeController],
  providers: [GenomeService],
  exports: [GenomeService],
})
export class GenomeModule {}
