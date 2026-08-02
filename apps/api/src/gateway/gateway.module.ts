import { Module } from "@nestjs/common";
import { HiggsGateway } from "./higgs.gateway";

@Module({
  providers: [HiggsGateway],
  exports: [HiggsGateway],
})
export class GatewayModule {}
