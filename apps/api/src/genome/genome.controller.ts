import { Controller, Get, Param, Query, UseGuards, Request } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GenomeService } from "./genome.service";

@ApiTags("Genome")
@Controller("genome")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GenomeController {
  constructor(private readonly genomeService: GenomeService) {}

  // ─── Get authenticated user's genome ──────────────────────────────────────
  @Get()
  @ApiOperation({
    summary: "Get the authenticated user's capability genome",
    description:
      "Returns GNN-computed competency scores, evidence subgraph for D3 visualization, and provenance metadata.",
  })
  @ApiResponse({
    status: 200,
    description: "Capability genome with competency scores and evidence graph",
    schema: {
      example: {
        userId: "clx...",
        version: 2,
        computedAt: "2026-08-03T06:00:00.000Z",
        competencies: [
          {
            competencyName: "Technical_Depth",
            gnnScore: 78,
            confidenceInterval: 0.82,
            version: 2,
            skillCount: 12,
            evidenceCount: 4,
          },
        ],
        evidenceCount: 7,
        completedEvidenceCount: 5,
        overallConfidence: 0.74,
        graph: {
          evidence: [],
          skills: [],
          competencies: [],
        },
      },
    },
  })
  async getGenome(@Request() req: { user: { sub: string } }) {
    return this.genomeService.getGenome(req.user.sub);
  }

  // ─── Get evidence subgraph (for drill-down provenance view) ──────────────
  // NOTE: All named routes MUST appear before @Get(':userId') to avoid wildcard capture.
  @Get("evidence")
  @ApiOperation({
    summary: "Get the evidence subgraph for provenance drill-down",
    description:
      "Returns raw graph nodes and edges for D3/Cytoscape rendering, enriched with Cloudinary URLs and status.",
  })
  async getEvidenceSubgraph(@Request() req: { user: { sub: string } }) {
    return this.genomeService.getEvidenceSubgraph(req.user.sub);
  }

  // ─── Evidence Timeline (chronological scrubber) ───────────────────────────
  @Get("timeline")
  @ApiOperation({
    summary: "Get evidence timeline for the chronological scrubber",
    description: "Returns all evidence nodes in chronological order for the timeline scrubber UI.",
  })
  async getTimeline(@Request() req: { user: { sub: string } }) {
    return this.genomeService.getTimeline(req.user.sub);
  }

  // ─── Time-travel: genome as of a past date ────────────────────────────────
  @Get("snapshot")
  @ApiOperation({
    summary: "Get genome snapshot as of a specific date (time-travel)",
    description: "Returns evidence and competency scores that existed at the given date. Enables 'what did my genome look like 6 months ago?' (§6 Evidence Timeline).",
  })
  @ApiQuery({ name: "asOf", required: true, description: "ISO date string, e.g. 2025-06-01T00:00:00Z" })
  async getSnapshot(
    @Query("asOf") asOf: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getSnapshot(req.user.sub, new Date(asOf));
  }

  // ─── Get Claude narration of genome (Layer 3) ────────────────────────────
  @Get("narration")
  @ApiOperation({
    summary: "Get a natural language explanation of the user's capability genome (Layer 3 — Claude)",
    description:
      "Returns a Claude-generated narrative grounded strictly in the GNN-computed genome JSON. " +
      "Claude cannot generate or modify scores — it only describes pre-computed graph data. " +
      "Requires ANTHROPIC_API_KEY to be set in the AI service .env.",
  })
  @ApiResponse({
    status: 200,
    description: "Claude narration of the capability genome",
    schema: {
      example: {
        userId: "clx...",
        narration:
          "Based on the computed capability genome, this individual demonstrates strong Technical Depth " +
          "(score: 78, confidence: 0.82), primarily driven by GitHub evidence...",
        narrationAvailable: true,
        genome: {},
      },
    },
  })
  async getNarration(@Request() req: { user: { sub: string } }) {
    return this.genomeService.getNarration(req.user.sub);
  }

  // ─── Trigger GNN recompute (Layer 2) and return updated genome ────────────
  @Get("recompute")
  @ApiOperation({
    summary: "Trigger a GNN recompute for the authenticated user and return the updated genome",
    description:
      "Fires a POST to the AI service's /api/v1/gnn/recompute endpoint, waits for completion, " +
      "then returns the freshly fetched genome. Used by the 'Recompute Genome' button in the UI.",
  })
  @ApiResponse({
    status: 200,
    description: "Updated genome after recompute",
  })
  async recompute(@Request() req: { user: { sub: string } }) {
    return this.genomeService.recompute(req.user.sub);
  }

  // ─── Get Claude narration for a single competency node (Layer 3) ─────────
  @Get(":competencyName/narration")
  @ApiOperation({
    summary: "Get Claude narration for a specific competency (Layer 3)",
    description:
      "Returns a 2-3 sentence Claude-generated explanation for a single competency node. " +
      "Used by the CompetencyDetail page when navigating to /genome/:competency.",
  })
  @ApiParam({ name: "competencyName", description: "Competency identifier, e.g. Technical_Depth" })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        competencyName: "Technical_Depth",
        narration: "Technical Depth is rated at 78 with a high confidence interval of 0.82...",
        available: true,
      },
    },
  })
  async getCompetencyNarration(
    @Param("competencyName") competencyName: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getCompetencyNarration(req.user.sub, competencyName);
  }

  // ─── Admin: get genome for any user ───────────────────────────────────────
  // IMPORTANT: This MUST remain last — the :userId wildcard captures any unmatched
  // path segment and would shadow all named routes defined after it.
  @Get(":userId")
  @ApiOperation({
    summary: "Get genome for a specific user (Company/Institution mode only)",
    description: "Only accessible by users in COMPANY or INSTITUTION_ADMIN mode.",
  })
  @ApiParam({ name: "userId", description: "Target user ID" })
  async getGenomeForUser(
    @Param("userId") targetUserId: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getGenomeForUser(req.user.sub, targetUserId);
  }
}
