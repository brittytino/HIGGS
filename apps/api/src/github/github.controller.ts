import { Controller, Get, Post, Delete, Request, UseGuards, Query, Redirect } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GitHubService } from "./github.service";

@ApiTags("GitHub")
@Controller("github")
export class GitHubController {
  constructor(private readonly githubService: GitHubService) {}

  @Get("connect-url")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get GitHub OAuth authorization URL" })
  getConnectUrl(@Request() req: { user: { sub: string } }) {
    return this.githubService.getAuthorizationUrl(req.user.sub);
  }

  @Get("callback")
  @ApiOperation({ summary: "GitHub OAuth callback — exchanges code for token" })
  async callback(@Query("code") code: string, @Query("state") state: string) {
    return this.githubService.handleCallback(code, state);
  }

  @Get("status")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get GitHub connection status for current user" })
  getStatus(@Request() req: { user: { sub: string } }) {
    return this.githubService.getConnectionStatus(req.user.sub);
  }

  @Get("repos")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List connected GitHub repositories" })
  listRepos(@Request() req: { user: { sub: string } }) {
    return this.githubService.listRepos(req.user.sub);
  }

  @Post("sync")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Trigger a GitHub repository sync" })
  triggerSync(@Request() req: { user: { sub: string } }) {
    return this.githubService.triggerSync(req.user.sub);
  }

  @Delete("disconnect")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Disconnect GitHub (revoke token, preserve graph)" })
  disconnect(@Request() req: { user: { sub: string } }) {
    return this.githubService.disconnect(req.user.sub);
  }
}
