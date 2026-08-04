import { Controller, Get, UseGuards, Request } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { OrgService } from "./org.service";

@ApiTags("Organisation")
@Controller("org")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrgController {
  constructor(private readonly orgService: OrgService) {}

  // ─── Org info ──────────────────────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: "Get organization info for the authenticated user's org" })
  getOrgInfo(@Request() req: { user: { sub: string } }) {
    return this.orgService.getOrgInfo(req.user.sub);
  }

  // ─── Workforce Heatmap (Company Mode — §4.1) ───────────────────────────────
  @Get("heatmap")
  @ApiOperation({
    summary: "Workforce Capability Heatmap — competency × member score matrix",
    description:
      "Company mode only. Returns a 2D matrix of GNN scores across all competencies for every org member. Use this data to render a heatmap visualization. Aggregates (avg/min/max/gap) are included per competency.",
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        orgId: "clx...",
        members: [{ id: "...", name: "Alice", rowIndex: 0 }],
        competencies: ["Technical_Depth", "Systems_Thinking"],
        heatmap: [[78, 62], [55, 70]],
        aggregates: { Technical_Depth: { avg: 66.5, min: 55, max: 78, gap: 11.5 } },
        generatedAt: "2026-08-03T06:00:00Z",
      },
    },
  })
  getWorkforceHeatmap(@Request() req: { user: { sub: string } }) {
    return this.orgService.getWorkforceHeatmap(req.user.sub);
  }

  // ─── Cohort Dashboard (Institution Mode — §4.2) ────────────────────────────
  @Get("cohort")
  @ApiOperation({
    summary: "Cohort capability dashboard for institution admins",
    description:
      "Institution mode only. Returns aggregate competency trends across all students. Weak competencies (cohort avg < 50) are flagged for curriculum adjustment. Top students by overall genome score included.",
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        orgId: "clx...",
        studentCount: 42,
        competencyTrends: {
          Technical_Depth: { avg: 61.2, weak: false, studentCount: 38 },
          Systems_Thinking: { avg: 43.1, weak: true, studentCount: 35 },
        },
        topStudents: [{ id: "...", name: "Bob", overallScore: 74 }],
        generatedAt: "2026-08-03T06:00:00Z",
      },
    },
  })
  getCohortDashboard(@Request() req: { user: { sub: string } }) {
    return this.orgService.getCohortDashboard(req.user.sub);
  }
}
