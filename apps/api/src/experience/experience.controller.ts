import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ExperienceService } from "./experience.service";
import { CreateExperienceDto } from "./dto/create-experience.dto";
import { UpdateExperienceDto } from "./dto/update-experience.dto";
import { generateOntologySuggestions } from "./ontology-suggestions";

@ApiTags("Experience")
@Controller("experience")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  // ─── Create experience entry ───────────────────────────────────────────────
  @Post()
  @ApiOperation({ summary: "Add a work/project experience entry" })
  @ApiResponse({ status: 201, description: "Experience entry created and queued for AI extraction" })
  async create(
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateExperienceDto
  ) {
    return this.experienceService.create(req.user.sub, dto);
  }

  // ─── List all experience entries ───────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: "List all experience entries for authenticated user" })
  async findAll(@Request() req: { user: { sub: string } }) {
    return this.experienceService.findAll(req.user.sub);
  }

  // ─── Get single experience entry ───────────────────────────────────────────
  @Get(":id")
  @ApiOperation({ summary: "Get a single experience entry by ID" })
  async findOne(
    @Param("id") id: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.experienceService.findOne(id, req.user.sub);
  }

  // ─── Update experience entry ───────────────────────────────────────────────
  @Put(":id")
  @ApiOperation({ summary: "Update an experience entry (re-queues AI extraction if content changed)" })
  async update(
    @Param("id") id: string,
    @Request() req: { user: { sub: string } },
    @Body() dto: UpdateExperienceDto
  ) {
    return this.experienceService.update(id, req.user.sub, dto);
  }

  // ─── Delete experience entry ───────────────────────────────────────────────
  @Delete(":id")
  @ApiOperation({ summary: "Delete an experience entry (graph node preserved for provenance)" })
  async remove(
    @Param("id") id: string,
    @Request() req: { user: { sub: string } }
  ) {
    return this.experienceService.remove(id, req.user.sub);
  }

  // ─── Ontology suggestions (interactive timeline builder) ──────────────────
  @Get("ontology-suggestions")
  @ApiOperation({
    summary: "Get real-time ontology skill/competency suggestions for an experience entry",
    description:
      "Used by the interactive experience timeline builder. Returns ranked skill/competency node suggestions based on role title and description keywords (§2.5 human-in-the-loop graph construction).",
  })
  @ApiQuery({ name: "role", required: true, description: "Job title / role name" })
  @ApiQuery({ name: "description", required: false, description: "Optional description for keyword extraction" })
  async getOntologySuggestions(
    @Query("role") role: string,
    @Query("description") description?: string
  ) {
    const suggestions = generateOntologySuggestions(role, description);
    return { role, suggestions };
  }
}
