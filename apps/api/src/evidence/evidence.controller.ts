import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Headers,
  RawBodyRequest,
  Req,
  Param,
  Query,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { EvidenceService } from "./evidence.service";
import { CreateEvidenceDto } from "./dto/create-evidence.dto";
import { EvidenceRecord } from "@higgs/database";

@ApiTags("Evidence")
@Controller("evidence")
export class EvidenceController {
  constructor(private readonly evidenceService: EvidenceService) {}

  // ─── Get signed Cloudinary upload URL ─────────────────────────────────────
  @Get("upload-signature")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get signed Cloudinary upload parameters" })
  async getUploadSignature(
    @Request() req: { user: { sub: string } },
    @Query("evidenceType") evidenceType: string
  ) {
    return this.evidenceService.generateUploadSignature(req.user.sub, evidenceType);
  }

  // ─── Cloudinary webhook (no auth — verified by signature) ─────────────────
  @Post("webhook/cloudinary")
  @ApiOperation({ summary: "Cloudinary upload-complete webhook" })
  async cloudinaryWebhook(
    @Body() body: unknown,
    @Headers("x-cld-signature") signature: string,
    @Headers("x-cld-timestamp") timestamp: string
  ) {
    return this.evidenceService.handleCloudinaryWebhook(body, signature, timestamp);
  }

  // ─── List user evidence ───────────────────────────────────────────────────
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List all evidence records for authenticated user" })
  async listEvidence(@Request() req: { user: { sub: string } }): Promise<EvidenceRecord[]> {
    return this.evidenceService.listEvidenceForUser(req.user.sub);
  }

  // ─── Create evidence record (manual, e.g. experience) ─────────────────────
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create an evidence record (for experience entries)" })
  async createEvidence(
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateEvidenceDto
  ): Promise<EvidenceRecord & { jobId?: string | number }> {
    return this.evidenceService.createEvidenceRecord(req.user.sub, dto);
  }

  // ─── Get evidence status ──────────────────────────────────────────────────
  @Get(":id/status")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get processing status of an evidence record" })
  async getEvidenceStatus(
    @Param("id") id: string,
    @Request() req: { user: { sub: string } }
  ): Promise<EvidenceRecord> {
    return this.evidenceService.getEvidenceStatus(id, req.user.sub);
  }
}
