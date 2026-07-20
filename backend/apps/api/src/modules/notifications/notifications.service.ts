import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";

export type NotifyInput = {
  userId: string; // recipient
  actorId?: string; // who triggered it
  type: string;
  category?: "SYSTEM" | "SOCIAL" | "MARKETPLACE" | "JOBS";
  title: string;
  body?: string;
  actionUrl?: string;
};

@Injectable()
export class NotificationsService {
  async notify(input: NotifyInput) {
    // Don't notify yourself.
    if (input.actorId && input.actorId === input.userId) return null;
    return prisma.notification.create({
      data: {
        userId: input.userId,
        actorId: input.actorId,
        type: input.type,
        category: input.category ?? "SOCIAL",
        title: input.title,
        body: input.body,
        actionUrl: input.actionUrl,
      },
    });
  }

  async markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
  }

  async markAllRead(userId: string) {
    return prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
  }

  async remove(id: string, userId: string) {
    return prisma.notification.deleteMany({ where: { id, userId } });
  }
}
