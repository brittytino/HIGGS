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
import { Logger, UseGuards } from "@nestjs/common";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
    credentials: true,
  },
  namespace: "/ws",
})
export class HelixGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(HelixGateway.name);

  // userId → Set of socketIds
  private userSockets = new Map<string, Set<string>>();

  afterInit(server: Server) {
    this.logger.log("🔌 Helix WebSocket Gateway initialized");
  }

  handleConnection(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    if (userId) {
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);
      this.logger.log(`Client connected: ${client.id} (user: ${userId})`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth?.userId as string | undefined;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // ─── Emit to a specific user (all their connected sockets) ───────────────

  emitToUser(userId: string, event: Record<string, unknown>) {
    const socketIds = this.userSockets.get(userId);
    if (!socketIds) return;

    for (const socketId of socketIds) {
      this.server.to(socketId).emit("helix:event", event);
    }
  }

  // ─── Subscribe: client joining their room ─────────────────────────────────

  @SubscribeMessage("helix:join")
  handleJoin(
    @MessageBody() data: { userId: string },
    @ConnectedSocket() client: Socket
  ) {
    client.join(`user:${data.userId}`);
    return { status: "joined", room: `user:${data.userId}` };
  }
}
