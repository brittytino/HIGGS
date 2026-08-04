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
  })
  async getGenome(@Request() req: { user: { sub: string } }) {
    return this.genomeService.getGenome(req.user.sub);
  }

  // ─── Get evidence subgraph (for drill-down provenance view) ──────────────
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
    description: "Returns evidence and competency scores that existed at the given date.",
  })
  @ApiQuery({ name: "asOf", required: true, description: "ISO date string, e.g. 2025-06-01T00:00:00Z" })
  async getSnapshot(
    @Query("asOf") asOf: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getSnapshot(req.user.sub, new Date(asOf));
  }

  // ─── Get Gemini narration of genome (Layer 3) ────────────────────────────
  @Get("narration")
  @ApiOperation({
    summary: "Get a natural language explanation of the user's capability genome (Layer 3 — Gemini)",
    description:
      "Returns a Gemini-generated narrative grounded strictly in the GNN-computed genome JSON. " +
      "Requires GEMINI_API_KEY to be set in the AI service .env.",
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
  async recompute(@Request() req: { user: { sub: string } }) {
    return this.genomeService.recompute(req.user.sub);
  }

  // ─── Get Gemini narration for a single competency node (Layer 3) ─────────
  @Get(":competencyName/narration")
  @ApiOperation({
    summary: "Get Gemini narration for a specific competency (Layer 3)",
    description:
      "Returns a 2-3 sentence Gemini-generated explanation for a single competency node.",
  })
  @ApiParam({ name: "competencyName", description: "Competency identifier, e.g. Technical_Depth" })
  async getCompetencyNarration(
    @Param("competencyName") competencyName: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getCompetencyNarration(req.user.sub, competencyName);
  }

  // ─── Admin: get genome for any user ───────────────────────────────────────
  @Get(":userId")
  @ApiOperation({
    summary: "Get genome for a specific user (Company/Institution mode only)",
  })
  @ApiParam({ name: "userId", description: "Target user ID" })
  async getGenomeForUser(
    @Param("userId") targetUserId: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.genomeService.getGenomeForUser(req.user.sub, targetUserId);
  }
}
