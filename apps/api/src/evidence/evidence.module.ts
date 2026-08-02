import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { EvidenceController } from "./evidence.controller";
import { EvidenceService } from "./evidence.service";

@Module({
  imports: [
    BullModule.registerQueue({ name: "evidence-ingestion" }),
  ],
  controllers: [EvidenceController],
  providers: [EvidenceService],
  exports: [EvidenceService],
})
export class EvidenceModule {}
