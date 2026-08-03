import { Controller, Get, Post, Param, UseGuards, Request } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { BenchmarkService } from "./benchmark.service";

@ApiTags("Benchmark")
@Controller("benchmark")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BenchmarkController {
  constructor(private readonly benchmarkService: BenchmarkService) {}

  // ─── List available role benchmarks ───────────────────────────────────────
  @Get("roles")
  @ApiOperation({ summary: "List all available industry role benchmarks" })
  @ApiResponse({
    status: 200,
    description: "Array of available roles with metadata",
    schema: {
      example: {
        roles: [
          {
            id: "clx123",
            roleName: "Software Engineer",
            roleCategory: "SOFTWARE_ENGINEER",
            version: 1,
            participantCount: 0,
            benchmarkUpdatedAt: "2026-08-01T00:00:00.000Z",
          },
        ],
      },
    },
  })
  async listRoles() {
    return this.benchmarkService.listRoles();
  }

  // ─── Compare user genome vs a role ────────────────────────────────────────
  @Get("compare/:roleCategory")
  @ApiOperation({
    summary: "Compare authenticated user's capability genome against a role benchmark",
    description:
      "Role categories: SOFTWARE_ENGINEER | DATA_SCIENTIST | PRODUCT_MANAGER | UX_DESIGNER | DEVOPS_ENGINEER",
  })
  @ApiParam({
    name: "roleCategory",
    enum: ["SOFTWARE_ENGINEER", "DATA_SCIENTIST", "PRODUCT_MANAGER", "UX_DESIGNER", "DEVOPS_ENGINEER"],
  })
  @ApiResponse({
    status: 200,
    description: "Benchmark comparison with gap analysis and optional LLM narrative",
    schema: {
      example: {
        userId: "clx...",
        role: "Software Engineer",
        roleCategory: "SOFTWARE_ENGINEER",
        overallFitScore: 74,
        gaps: [
          {
            competencyName: "Systems_Thinking",
            currentScore: 40,
            targetScore: 72,
            gapScore: -32,
            weight: 0.2,
          },
        ],
        benchmarkVersion: 1,
        comparedAt: "2026-08-03T00:00:00.000Z",
        narrative: "Your technical depth is strong...",
      },
    },
  })
  async compare(
    @Param("roleCategory") roleCategory: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.benchmarkService.compareUserToRole(req.user.sub, roleCategory);
  }

  // ─── Admin: Recalculate benchmark from real data (§5) ─────────────────────
  @Post("recalculate/:roleCategory")
  @ApiOperation({
    summary: "Recalculate benchmark targets from aggregate user data (Admin — §5)",
    description:
      "Recomputes the weighted competency targets for a role benchmark using real aggregate evidence from all users. Bumps the version. Requires minimum 3 participants.",
  })
  @ApiParam({ name: "roleCategory", enum: ["SOFTWARE_ENGINEER", "DATA_SCIENTIST", "PRODUCT_MANAGER", "UX_DESIGNER", "DEVOPS_ENGINEER"] })
  async recalculate(@Param("roleCategory") roleCategory: string) {
    return this.benchmarkService.recalculateBenchmark(roleCategory);
  }
}
