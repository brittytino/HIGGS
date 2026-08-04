import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { prisma } from "@higgs/database";
import { upsertPerson } from "@higgs/graph";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService
  ) {}

  // ─── Register ─────────────────────────────────────────────────────────────

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Create org if needed
    let orgId: string | undefined;
    if (dto.orgName) {
      const org = await prisma.organization.create({
        data: {
          name: dto.orgName,
          type: dto.mode === "COMPANY" ? "COMPANY" : "INSTITUTION",
        },
      });
      orgId = org.id;
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: dto.name,
        passwordHash,
        mode: dto.mode,
        orgId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        mode: true,
        orgId: true,
        createdAt: true,
      },
    });

    // Create Person node in the knowledge graph
    try {
      await upsertPerson({ userId: user.id, mode: user.mode });
    } catch {
      // Non-fatal graph synchronization
    }

    // Audit log
    await prisma.auditLog.create({
      data: { userId: user.id, action: "USER_REGISTERED", metadata: { mode: dto.mode } },
    });

    const tokens = await this.generateTokens(user.id, user.email, user.mode);
    return { user, ...tokens };
  }

  // ─── Login ────────────────────────────────────────────────────────────────

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedException("Invalid credentials");
    }


    const tokens = await this.generateTokens(user.id, user.email, user.mode);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        mode: user.mode,
        orgId: user.orgId,
        githubConnected: !!user.githubToken,
      },
      ...tokens,
    };
  }

  // ─── Refresh Token ────────────────────────────────────────────────────────

  async refreshToken(refreshToken: string) {
    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const tokens = await this.generateTokens(
      session.user.id,
      session.user.email,
      session.user.mode
    );

    // Rotate refresh token
    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: tokens.refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return tokens;
  }

  // ─── Logout ───────────────────────────────────────────────────────────────

  async logout(userId: string, refreshToken: string) {
    await prisma.session.deleteMany({
      where: { userId, refreshToken },
    });
  }

  // ─── Get Me ───────────────────────────────────────────────────────────────

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        mode: true,
        orgId: true,
        githubUsername: true,
        githubAvatarUrl: true,
        githubLastSyncedAt: true,
        createdAt: true,
        organization: { select: { id: true, name: true, type: true } },
      },
    });

    if (!user) throw new NotFoundException("User not found");

    return {
      ...user,
      githubConnected: !!(await prisma.user.findUnique({
        where: { id: userId },
        select: { githubToken: true },
      }))?.githubToken,
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private async generateTokens(userId: string, email: string, mode: string) {
    const payload = { sub: userId, email, mode };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.get("JWT_SECRET"),
        expiresIn: "15m",
      }),
      this.jwtService.signAsync(payload, {
        secret: this.config.get("JWT_REFRESH_SECRET"),
        expiresIn: "7d",
      }),
    ]);

    // Persist refresh token
    await prisma.session.create({
      data: {
        userId,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }

  // ─── Validate JWT payload (used by JwtStrategy) ───────────────────────────

  async validateUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, mode: true },
    });
  }
}
