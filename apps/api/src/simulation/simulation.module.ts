import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { SimulationController } from "./simulation.controller";
import { SimulationService } from "./simulation.service";

@Module({
  imports: [BullModule.registerQueue({ name: "evidence-ingestion" })],
  controllers: [SimulationController],
  providers: [SimulationService],
  exports: [SimulationService],
})
export class SimulationModule {}
