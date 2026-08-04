import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HiggsGateway } from "./higgs.gateway";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule, ConfigModule],
  providers: [HiggsGateway],
  exports: [HiggsGateway],
})
export class GatewayModule {}
