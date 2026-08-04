import { Controller, Get, Patch, Body, UseGuards, Request, Delete } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { UserService } from "./user.service";

@ApiTags("User")
@Controller("user")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get("profile")
  @ApiOperation({ summary: "Get user profile" })
  getProfile(@Request() req: { user: { sub: string } }) {
    return this.userService.getProfile(req.user.sub);
  }

  @Patch("profile")
  @ApiOperation({ summary: "Update user profile" })
  @ApiBody({ schema: { example: { name: "Alex Mercer" } } })
  updateProfile(@Request() req: { user: { sub: string } }, @Body() body: { name?: string }) {
    return this.userService.updateProfile(req.user.sub, body);
  }

  @Patch("mode")
  @ApiOperation({ summary: "Switch user mode (Company / Student / Institution)" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        mode: {
          type: "string",
          enum: ["COMPANY", "STUDENT", "INSTITUTION_ADMIN"],
          example: "STUDENT",
        },
      },
    },
  })
  switchMode(@Request() req: { user: { sub: string } }, @Body() body: { mode: string }) {
    return this.userService.switchMode(req.user.sub, body.mode);
  }

  @Get("evidence-summary")
  @ApiOperation({ summary: "Get evidence ingestion summary for the user" })
  getEvidenceSummary(@Request() req: { user: { sub: string } }) {
    return this.userService.getEvidenceSummary(req.user.sub);
  }

  @Get("audit-log")
  @ApiOperation({
    summary: "Get user's audit log entries (§9 — transparency and trust)",
    description:
      "Returns all audit events for the authenticated user: GITHUB_CONNECTED, MODE_SWITCHED, EVIDENCE_UPLOADED, etc. Enables full transparency of all actions recorded by HIGGS.",
  })
  async getAuditLog(@Request() req: { user: { sub: string } }) {
    return this.userService.getAuditLog(req.user.sub);
  }
}
