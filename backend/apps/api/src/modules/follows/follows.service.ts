import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class FollowsService {
  constructor(private readonly notifications: NotificationsService) {}

  async follow(user: JwtUser, username: string) {
    const target = await prisma.profile.findUnique({ where: { username } });
    if (!target) throw new NotFoundException("User not found");
    if (target.userId === user.sub) throw new ForbiddenException("Cannot follow yourself");

    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId: user.sub, followingId: target.userId } },
      create: { followerId: user.sub, followingId: target.userId },
      update: {},
    });

    const me = await prisma.profile.findUnique({ where: { userId: user.sub } });
    await this.notifications.notify({
      userId: target.userId,
      actorId: user.sub,
      type: "FOLLOW",
      title: `${me?.displayName ?? "Someone"} started following you`,
      actionUrl: `/profile/${me?.username}`,
    });

    return { following: true };
  }

  async unfollow(user: JwtUser, username: string) {
    const target = await prisma.profile.findUnique({ where: { username } });
    if (!target) throw new NotFoundException("User not found");
    await prisma.follow.deleteMany({
      where: { followerId: user.sub, followingId: target.userId },
    });
    return { following: false };
  }

  async status(user: JwtUser, username: string) {
    const target = await prisma.profile.findUnique({ where: { username } });
    if (!target) throw new NotFoundException("User not found");
    const f = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: user.sub, followingId: target.userId } },
    });
    return { following: Boolean(f) };
  }

  async list(username: string, kind: "followers" | "following") {
    const target = await prisma.profile.findUnique({ where: { username } });
    if (!target) throw new NotFoundException("User not found");

    if (kind === "followers") {
      const rows = await prisma.follow.findMany({
        where: { followingId: target.userId },
        include: { follower: { include: { profile: true } } },
        orderBy: { createdAt: "desc" },
      });
      return rows.map((r) => r.follower.profile);
    }
    const rows = await prisma.follow.findMany({
      where: { followerId: target.userId },
      include: { following: { include: { profile: true } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => r.following.profile);
  }

  async suggested(user: JwtUser, take = 5) {
    const following = await prisma.follow.findMany({
      where: { followerId: user.sub },
      select: { followingId: true },
    });
    const exclude = [user.sub, ...following.map((f) => f.followingId)];
    const profiles = await prisma.profile.findMany({
      where: { userId: { notIn: exclude } },
      take,
      orderBy: { username: "asc" },
    });
    return profiles;
  }

  async counts(userId: string) {
    const [followers, following] = await Promise.all([
      prisma.follow.count({ where: { followingId: userId } }),
      prisma.follow.count({ where: { followerId: userId } }),
    ]);
    return { followers, following };
  }
}
