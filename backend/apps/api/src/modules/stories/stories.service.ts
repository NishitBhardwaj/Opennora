import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";
import { RealtimeService } from "../realtime/realtime.service";

const STORY_TTL_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class StoriesService {
  constructor(
    private readonly notifications: NotificationsService,
    private readonly realtime: RealtimeService,
  ) {}

  private include() {
    return {
      user: { include: { profile: true } },
      media: true,
      hashtags: { include: { hashtag: true } },
      _count: { select: { views: true, reactions: true, replies: true } },
    } as const;
  }

  async create(
    user: JwtUser,
    data: {
      type?: string;
      mediaId?: string;
      text?: string;
      bgColor?: string;
      pollQuestion?: string;
      pollOptions?: unknown;
      questionPrompt?: string;
      countdownTo?: string;
      musicTitle?: string;
      location?: string;
      privacy?: string;
      hashtags?: string[];
      mentions?: string[];
      productRef?: string;
    },
  ) {
    const expiresAt = new Date(Date.now() + STORY_TTL_MS);
    const story = await prisma.story.create({
      data: {
        userId: user.sub,
        type: data.type ?? "IMAGE",
        mediaId: data.mediaId,
        text: data.text,
        bgColor: data.bgColor,
        pollQuestion: data.pollQuestion,
        pollOptions: data.pollOptions as object,
        questionPrompt: data.questionPrompt,
        countdownTo: data.countdownTo ? new Date(data.countdownTo) : undefined,
        musicTitle: data.musicTitle,
        location: data.location,
        privacy: data.privacy ?? "PUBLIC",
        productRef: data.productRef,
        expiresAt,
        hashtags: data.hashtags?.length
          ? {
              create: await this.upsertHashtags(data.hashtags),
            }
          : undefined,
      },
      include: this.include(),
    });

    if (data.mentions?.length) {
      await this.notifyMentions(user, story.id, data.mentions);
    }
    return story;
  }

  private async upsertHashtags(tags: string[]) {
    return Promise.all(
      tags.map(async (t) => {
        const tag = t.replace(/^#/, "").toLowerCase();
        const row = await prisma.hashtag.upsert({
          where: { tag },
          create: { tag },
          update: { postCount: { increment: 1 } },
        });
        return { hashtagId: row.id };
      }),
    );
  }

  private async notifyMentions(actor: JwtUser, storyId: string, mentions: string[]) {
    const profiles = await prisma.profile.findMany({ where: { username: { in: mentions } } });
    const me = await prisma.profile.findUnique({ where: { userId: actor.sub } });
    for (const p of profiles) {
      await this.notifications.notify({
        userId: p.userId,
        actorId: actor.sub,
        type: "MENTION",
        title: `${me?.displayName ?? "Someone"} mentioned you in a story`,
        actionUrl: `/story/${storyId}`,
      });
    }
  }

  async feed(user: JwtUser) {
    const following = await prisma.follow.findMany({
      where: { followerId: user.sub },
      select: { followingId: true },
    });
    const userIds = [user.sub, ...following.map((f) => f.followingId)];
    const now = new Date();
    const stories = await prisma.story.findMany({
      where: { userId: { in: userIds }, expiresAt: { gt: now } },
      include: this.include(),
      orderBy: { createdAt: "desc" },
    });
    // group by user
    const byUser = new Map<string, typeof stories>();
    for (const s of stories) {
      if (!byUser.has(s.userId)) byUser.set(s.userId, []);
      byUser.get(s.userId)!.push(s);
    }
    return Array.from(byUser.values());
  }

  async byUser(username: string) {
    const profile = await prisma.profile.findUnique({ where: { username } });
    if (!profile) throw new NotFoundException("User not found");
    const now = new Date();
    return prisma.story.findMany({
      where: { userId: profile.userId, expiresAt: { gt: now } },
      include: this.include(),
      orderBy: { createdAt: "asc" },
    });
  }

  async view(user: JwtUser, storyId: string) {
    const story = await prisma.story.findUnique({ where: { id: storyId } });
    if (!story) throw new NotFoundException("Story not found");
    await prisma.storyView.upsert({
      where: { storyId_userId: { storyId, userId: user.sub } },
      create: { storyId, userId: user.sub },
      update: {},
    });
    this.realtime.toUser(story.userId, "story:view", { storyId, userId: user.sub });
    return { ok: true };
  }

  async react(user: JwtUser, storyId: string, emoji: string) {
    const story = await prisma.story.findUnique({ where: { id: storyId } });
    if (!story) throw new NotFoundException("Story not found");
    await prisma.storyReaction.upsert({
      where: { storyId_userId: { storyId, userId: user.sub } },
      create: { storyId, userId: user.sub, emoji },
      update: { emoji },
    });
    this.realtime.toUser(story.userId, "story:reaction", { storyId, emoji });
    return { ok: true };
  }

  async reply(user: JwtUser, storyId: string, content: string) {
    const story = await prisma.story.findUnique({
      where: { id: storyId },
      include: { user: { include: { profile: true } } },
    });
    if (!story) throw new NotFoundException("Story not found");
    const reply = await prisma.storyReply.create({
      data: { storyId, userId: user.sub, content },
    });
    await this.notifications.notify({
      userId: story.userId,
      actorId: user.sub,
      type: "STORY_REPLY",
      title: "New reply to your story",
      actionUrl: `/story/${storyId}`,
    });
    return reply;
  }

  async remove(user: JwtUser, storyId: string) {
    const story = await prisma.story.findUnique({ where: { id: storyId } });
    if (!story) throw new NotFoundException("Story not found");
    if (story.userId !== user.sub) throw new ForbiddenException("Not allowed");
    await prisma.story.delete({ where: { id: storyId } });
    return { ok: true };
  }
}
