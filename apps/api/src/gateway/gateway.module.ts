import { Module } from "@nestjs/common";
import { HelixGateway } from "./helix.gateway";

@Module({
  providers: [HelixGateway],
  exports: [HelixGateway],
})
export class GatewayModule {}
