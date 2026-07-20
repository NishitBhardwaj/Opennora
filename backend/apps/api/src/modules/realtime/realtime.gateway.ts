import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import type { Server, Socket } from "socket.io";
import { RealtimeService } from "./realtime.service";
import { prisma } from "@openora/database";

@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly realtime: RealtimeService) {}

  afterInit() {
    this.realtime.attach(this.server);
    this.logger.log("WebSocket gateway initialized");
  }

  async handleConnection(client: Socket) {
    const token =
      (client.handshake.auth?.token as string) ??
      (client.handshake.query?.token as string);
    const user = this.realtime.resolveUser(token);
    if (!user) {
      client.disconnect();
      return;
    }
    client.data.userId = user.sub;
    this.realtime.register(user.sub, client.id);
    // Keep presence table roughly in sync (best-effort; no DB required to run).
    prisma.presence
      .upsert({
        where: { userId: user.sub },
        create: { userId: user.sub, online: true },
        update: { online: true, lastSeen: new Date() },
      })
      .catch(() => {});
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data?.userId as string | undefined;
    if (!userId) return;
    this.realtime.unregister(userId, client.id);
    prisma.presence
      .updateMany({ where: { userId }, data: { online: false, lastSeen: new Date() } })
      .catch(() => {});
  }

  @SubscribeMessage("typing")
  onTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { chatId: string; typing: boolean },
  ) {
    const userId = client.data?.userId as string;
    if (!userId) return;
    this.realtime.toRoom(`chat:${body.chatId}`, "typing", {
      chatId: body.chatId,
      userId,
      typing: body.typing,
    });
  }

  @SubscribeMessage("joinChat")
  onJoinChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { chatId: string },
  ) {
    client.join(`chat:${body.chatId}`);
  }

  @SubscribeMessage("leaveChat")
  onLeaveChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { chatId: string },
  ) {
    client.leave(`chat:${body.chatId}`);
  }
}
