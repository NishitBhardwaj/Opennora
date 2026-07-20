import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class LikesService {
  constructor(private readonly notifications: NotificationsService) {}

  async like(user: JwtUser, postId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId }, include: { user: { include: { profile: true } } } });
    if (!post) throw new NotFoundException("Post not found");

    await prisma.like.upsert({
      where: { userId_postId: { userId: user.sub, postId } },
      create: { userId: user.sub, postId },
      update: {},
    });
    await prisma.post.update({ where: { id: postId }, data: { likeCount: { increment: 1 } } });

    await this.notifications.notify({
      userId: post.userId,
      actorId: user.sub,
      type: "LIKE",
      title: "Someone liked your post",
      body: post.content?.slice(0, 60),
      actionUrl: `/profile/${post.user.profile?.username}`,
    });
    return { liked: true };
  }

  async unlike(user: JwtUser, postId: string) {
    const existing = await prisma.like.findUnique({
      where: { userId_postId: { userId: user.sub, postId } },
    });
    if (existing) {
      await prisma.like.delete({ where: { userId_postId: { userId: user.sub, postId } } });
      await prisma.post.update({ where: { id: postId }, data: { likeCount: { decrement: 1 } } });
    }
    return { liked: false };
  }

  async status(user: JwtUser, postId: string) {
    const l = await prisma.like.findUnique({
      where: { userId_postId: { userId: user.sub, postId } },
    });
    return { liked: Boolean(l) };
  }
}
