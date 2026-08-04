import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Server, Socket } from "socket.io";

interface JwtPayload {
  sub: string;
  email: string;
  mode: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
    credentials: true,
  },
  namespace: "/ws",
})
export class HiggsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(HiggsGateway.name);

  // userId → Set of socketIds
  private userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService
  ) {}

  afterInit(server: Server) {
    this.logger.log("🔌 HIGGS WebSocket Gateway initialized");
  }

  async handleConnection(client: Socket) {
    try {
      // Extract JWT from handshake — client must send: { auth: { token: "Bearer ..." } }
      const rawToken =
        (client.handshake.auth?.token as string | undefined) ??
        (client.handshake.headers?.authorization as string | undefined);

      if (!rawToken) {
        this.logger.warn(`WS connection rejected — no token (socket: ${client.id})`);
        client.emit("higgs:error", { message: "Authentication required" });
        client.disconnect(true);
        return;
      }

      const token = rawToken.startsWith("Bearer ") ? rawToken.slice(7) : rawToken;

      // Verify JWT
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.get<string>("JWT_SECRET"),
      });

      const userId = payload.sub;
      if (!userId) throw new Error("No userId in token");

      // Register socket under the authenticated userId
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      // Store userId on socket for later use
      (client as Socket & { userId?: string }).userId = userId;

      // Auto-join the user's personal room
      client.join(`user:${userId}`);

      this.logger.log(`Client connected: ${client.id} (user: ${userId})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid token";
      this.logger.warn(`WS connection rejected — ${msg} (socket: ${client.id})`);
      client.emit("higgs:error", { message: "Authentication failed" });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = (client as Socket & { userId?: string }).userId;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // ─── Emit to a specific user (all their connected sockets) ───────────────

  emitToUser(userId: string, event: Record<string, unknown>) {
    const socketIds = this.userSockets.get(userId);
    if (!socketIds) return;

    for (const socketId of socketIds) {
      this.server.to(socketId).emit("higgs:event", event);
    }
  }

  // ─── Subscribe: client joining their room (backward compat) ──────────────

  @SubscribeMessage("higgs:join")
  handleJoin(
    @MessageBody() data: { userId: string },
    @ConnectedSocket() client: Socket & { userId?: string }
  ) {
    // Only allow joining your own room (verified by JWT on connection)
    const authenticatedUserId = client.userId;
    if (!authenticatedUserId || authenticatedUserId !== data.userId) {
      return { status: "error", message: "Cannot join another user's room" };
    }

    client.join(`user:${authenticatedUserId}`);
    return { status: "joined", room: `user:${authenticatedUserId}` };
  }

  // ─── Ping / health check ──────────────────────────────────────────────────

  @SubscribeMessage("higgs:ping")
  handlePing(@ConnectedSocket() client: Socket & { userId?: string }) {
    return { status: "pong", userId: client.userId, timestamp: Date.now() };
  }
}
