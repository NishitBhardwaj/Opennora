import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class SharesService {
  constructor(private readonly notifications: NotificationsService) {}

  async share(user: JwtUser, postId: string, platform = "INTERNAL") {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { user: { include: { profile: true } } },
    });
    if (!post) throw new NotFoundException("Post not found");

    await prisma.share.create({ data: { userId: user.sub, postId, platform } });
    await prisma.post.update({ where: { id: postId }, data: { shareCount: { increment: 1 } } });

    await this.notifications.notify({
      userId: post.userId,
      actorId: user.sub,
      type: "SHARE",
      title: "Your post was shared",
      actionUrl: `/profile/${post.user.profile?.username}`,
    });
    return { shared: true };
  }

  async count(postId: string) {
    return prisma.share.count({ where: { postId } });
  }
}
