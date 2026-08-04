import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { ExperienceController } from "./experience.controller";
import { ExperienceService } from "./experience.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: "evidence-ingestion",
    }),
  ],
  controllers: [ExperienceController],
  providers: [ExperienceService],
  exports: [ExperienceService],
})
export class ExperienceModule {}
