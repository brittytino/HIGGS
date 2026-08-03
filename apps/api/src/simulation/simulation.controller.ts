import { Controller, Get, Post, Body, Param, UseGuards, Request } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { SimulationService } from "./simulation.service";

class StartScenarioDto {
  @IsString() scenarioId: string;
}

class SubmitChoiceDto {
  @IsString() sessionId: string;
  @IsString() choiceId: string;
}

@ApiTags("Simulation")
@Controller("simulation")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SimulationController {
  constructor(private readonly simulationService: SimulationService) {}

  // ─── List available scenarios ─────────────────────────────────────────────
  @Get("scenarios")
  @ApiOperation({
    summary: "List available workplace simulation scenarios",
    description: "Returns 3 predefined branching scenarios covering incident response, stakeholder conflict, and architecture decisions.",
  })
  listScenarios() {
    return { scenarios: this.simulationService.listScenarios() };
  }

  // ─── Start a scenario session ─────────────────────────────────────────────
  @Post("start")
  @ApiOperation({
    summary: "Start a simulation scenario session",
    description:
      "Creates a session and returns the first decision point. User's choices are recorded as graph evidence on completion (§6 Live Simulation).",
  })
  @ApiBody({
    schema: { example: { scenarioId: "scenario_prod_incident" } },
  })
  startScenario(
    @Body() dto: StartScenarioDto,
    @Request() req: { user: { sub: string } }
  ) {
    return this.simulationService.startScenario(req.user.sub, dto.scenarioId);
  }

  // ─── Submit a choice ──────────────────────────────────────────────────────
  @Post("choice")
  @ApiOperation({
    summary: "Submit a choice in an active simulation session",
    description:
      "Returns feedback text, skill outcomes, and the next decision step. On the final choice, returns session summary and persists skills as EvidenceNode in Neo4j.",
  })
  @ApiBody({
    schema: {
      example: {
        sessionId: "sim_user123_1722000000000",
        choiceId: "s1_c1",
      },
    },
  })
  submitChoice(
    @Body() dto: SubmitChoiceDto,
    @Request() req: { user: { sub: string } }
  ) {
    return this.simulationService.submitChoice(dto.sessionId, req.user.sub, dto.choiceId);
  }
}
