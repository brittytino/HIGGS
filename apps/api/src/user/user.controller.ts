import { Controller, Get, Patch, Body, UseGuards, Request, Delete } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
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
  updateProfile(@Request() req: { user: { sub: string } }, @Body() body: { name?: string }) {
    return this.userService.updateProfile(req.user.sub, body);
  }

  @Patch("mode")
  @ApiOperation({ summary: "Switch user mode (Company / Student / Institution)" })
  switchMode(@Request() req: { user: { sub: string } }, @Body() body: { mode: string }) {
    return this.userService.switchMode(req.user.sub, body.mode);
  }

  @Get("evidence-summary")
  @ApiOperation({ summary: "Get evidence ingestion summary for the user" })
  getEvidenceSummary(@Request() req: { user: { sub: string } }) {
    return this.userService.getEvidenceSummary(req.user.sub);
  }
}
