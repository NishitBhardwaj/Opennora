import { Injectable, Logger } from "@nestjs/common";
import { verifyAccessToken } from "@openora/auth";
import type { JwtUser } from "@openora/common";
import { Server } from "socket.io";

export type SocketUser = JwtUser & { socketId: string };

/**
 * Central emitter for real-time events. Other modules inject this to push
 * chat messages, typing indicators, presence changes, and live notifications
 * to connected clients without importing socket.io directly.
 */
@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);
  private io: Server | null = null;
  // userId -> set of socketIds
  private connections = new Map<string, Set<string>>();
  // userId -> presence
  private presence = new Map<string, { online: boolean; lastSeen: Date }>();

  attach(server: Server) {
    this.io = server;
  }

  register(userId: string, socketId: string) {
    if (!this.connections.has(userId)) this.connections.set(userId, new Set());
    this.connections.get(userId)!.add(socketId);
    this.presence.set(userId, { online: true, lastSeen: new Date() });
    this.broadcastPresence(userId, true);
  }

  unregister(userId: string, socketId: string) {
    const set = this.connections.get(userId);
    if (set) {
      set.delete(socketId);
      if (set.size === 0) {
        this.connections.delete(userId);
        this.presence.set(userId, { online: false, lastSeen: new Date() });
        this.broadcastPresence(userId, false);
      }
    }
  }

  isOnline(userId: string) {
    return this.connections.has(userId);
  }

  toUser(userId: string, event: string, payload: unknown) {
    const set = this.connections.get(userId);
    if (!set || !this.io) return;
    for (const sid of set) this.io.to(sid).emit(event, payload);
  }

  toRoom(room: string, event: string, payload: unknown) {
    this.io?.to(room).emit(event, payload);
  }

  joinRoom(userId: string, room: string) {
    const set = this.connections.get(userId);
    if (!set || !this.io) return;
    for (const sid of set) this.io.sockets.sockets.get(sid)?.join(room);
  }

  private broadcastPresence(userId: string, online: boolean) {
    // Presence is delivered to anyone who has the user in their social graph;
    // for now we broadcast globally so the UI can show online badges.
    this.io?.emit("presence", { userId, online, lastSeen: new Date() });
  }

  resolveUser(token?: string): JwtUser | null {
    if (!token) return null;
    try {
      return verifyAccessToken(token.replace("Bearer ", "")) as JwtUser;
    } catch {
      return null;
    }
  }
}
