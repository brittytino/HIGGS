import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { EvidenceProcessor } from "./evidence.processor";
import { AiClientModule } from "../ai-client/ai-client.module";
import { GatewayModule } from "../gateway/gateway.module";

@Module({
  imports: [
    BullModule.registerQueue({ name: "evidence-ingestion" }),
    AiClientModule,
    GatewayModule,
  ],
  providers: [EvidenceProcessor],
})
export class QueueModule {}
