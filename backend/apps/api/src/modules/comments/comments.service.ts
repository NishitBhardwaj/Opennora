import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";

export class CreateCommentDto {
  content!: string;
  parentCommentId?: string;
}

@Injectable()
export class CommentsService {
  constructor(private readonly notifications: NotificationsService) {}

  private include() {
    return { user: { include: { profile: true } }, _count: { select: { likes: true } }, likes: { select: { userId: true } } } as const;
  }

  async list(postId: string) {
    const comments = await prisma.comment.findMany({
      where: { postId, parentCommentId: null },
      include: {
        ...this.include(),
        replies: { include: this.include(), orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "asc" },
    });
    return comments;
  }

  async create(user: JwtUser, postId: string, data: { content: string; parentCommentId?: string }) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException("Post not found");

    const comment = await prisma.comment.create({
      data: { postId, userId: user.sub, content: data.content, parentCommentId: data.parentCommentId },
      include: this.include(),
    });
    await prisma.post.update({ where: { id: postId }, data: { commentCount: { increment: 1 } } });

    if (data.parentCommentId) {
      const parent = await prisma.comment.findUnique({ where: { id: data.parentCommentId }, include: { user: true } });
      if (parent) {
        await this.notifications.notify({
          userId: parent.userId,
          actorId: user.sub,
          type: "REPLY",
          title: "New reply to your comment",
          actionUrl: `/post/${postId}`,
        });
      }
    } else {
      await this.notifications.notify({
        userId: post.userId,
        actorId: user.sub,
        type: "COMMENT",
        title: "New comment on your post",
        actionUrl: `/post/${postId}`,
      });
    }
    return comment;
  }

  async update(user: JwtUser, id: string, content: string) {
    const c = await prisma.comment.findUnique({ where: { id } });
    if (!c) throw new NotFoundException("Comment not found");
    if (c.userId !== user.sub) throw new NotFoundException("Not allowed");
    return prisma.comment.update({ where: { id }, data: { content }, include: this.include() });
  }

  async remove(user: JwtUser, id: string) {
    const c = await prisma.comment.findUnique({ where: { id } });
    if (!c) throw new NotFoundException("Comment not found");
    if (c.userId !== user.sub) throw new NotFoundException("Not allowed");
    await prisma.comment.delete({ where: { id } });
    await prisma.post.update({ where: { id: c.postId }, data: { commentCount: { decrement: 1 } } });
    return { success: true };
  }

  async like(user: JwtUser, commentId: string) {
    const c = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!c) throw new NotFoundException("Comment not found");
    await prisma.commentLike.upsert({
      where: { userId_commentId: { userId: user.sub, commentId } },
      create: { userId: user.sub, commentId },
      update: {},
    });
    await prisma.comment.update({ where: { id: commentId }, data: { likeCount: { increment: 1 } } });
    return { liked: true };
  }

  async unlike(user: JwtUser, commentId: string) {
    const existing = await prisma.commentLike.findUnique({
      where: { userId_commentId: { userId: user.sub, commentId } },
    });
    if (existing) {
      await prisma.commentLike.delete({ where: { userId_commentId: { userId: user.sub, commentId } } });
      await prisma.comment.update({ where: { id: commentId }, data: { likeCount: { decrement: 1 } } });
    }
    return { liked: false };
  }
}
