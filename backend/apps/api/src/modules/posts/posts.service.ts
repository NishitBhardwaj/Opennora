import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

const HASHTAG_RE = /(^|\s)#(\w{1,30})/g;

@Injectable()
export class PostsService {
  async create(
    user: JwtUser,
    data: { content?: string; visibility?: string; mediaIds?: string[]; productRef?: string },
  ) {
    if (!data.content && (!data.mediaIds || data.mediaIds.length === 0)) {
      throw new ForbiddenException("Post must have content or media");
    }

    const tags = this.extractHashtags(data.content ?? "");

    const post = await prisma.post.create({
      data: {
        userId: user.sub,
        content: data.content,
        visibility: data.visibility ?? "PUBLIC",
        productRef: data.productRef,
        media: data.mediaIds?.length
          ? {
              create: data.mediaIds.map((mediaId, i) => ({
                mediaId,
                type: "IMAGE",
                sortOrder: i,
              })),
            }
          : undefined,
        hashtags: {
          create: tags.map((tag) => ({
            hashtag: { connectOrCreate: { where: { tag }, create: { tag } } },
          })),
        },
      },
      include: this.postInclude(),
    });

    await this.bumpHashtagCounts(tags, 1);
    return post;
  }

  async feed(user: JwtUser, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 20, 50);
    const following = await prisma.follow.findMany({
      where: { followerId: user.sub },
      select: { followingId: true },
    });
    const followingIds = following.map((f) => f.followingId);

    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { visibility: "PUBLIC" },
          { userId: { in: followingIds } },
          { userId: user.sub },
        ],
      },
      include: this.postInclude(),
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });

    return this.paginate(posts, take);
  }

  async explore(user: JwtUser, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 30, 50);
    // Trending-ish: public posts, most interactions first (basic ranking).
    const posts = await prisma.post.findMany({
      where: { visibility: "PUBLIC" },
      include: this.postInclude(),
      orderBy: [{ likeCount: "desc" }, { createdAt: "desc" }],
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });
    return this.paginate(posts, take);
  }

  async byUser(username: string, viewerId: string, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 20, 50);
    const profile = await prisma.profile.findUnique({ where: { username } });
    if (!profile) throw new NotFoundException("User not found");

    const posts = await prisma.post.findMany({
      where: {
        userId: profile.userId,
        OR: [
          { visibility: "PUBLIC" },
          { userId: viewerId },
          { visibility: "FOLLOWERS" }, // simplified: show to all for MVP
        ],
      },
      include: this.postInclude(),
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });
    return this.paginate(posts, take);
  }

  async getOne(id: string) {
    const post = await prisma.post.findUnique({ where: { id }, include: this.postInclude() });
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async update(user: JwtUser, id: string, data: { content?: string; visibility?: string }) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.userId !== user.sub) throw new ForbiddenException("Not your post");
    return prisma.post.update({
      where: { id },
      data: { content: data.content, visibility: data.visibility },
      include: this.postInclude(),
    });
  }

  async remove(user: JwtUser, id: string) {
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.userId !== user.sub) throw new ForbiddenException("Not your post");
    await prisma.post.delete({ where: { id } });
    return { success: true };
  }

  // --- helpers ---

  private postInclude() {
    return {
      user: { include: { profile: true } },
      media: { include: { media: true }, orderBy: { sortOrder: "asc" } },
      hashtags: { include: { hashtag: true } },
      productTags: { include: { productRef: true } },
      likes: { select: { userId: true } },
      _count: { select: { comments: true, shares: true, likes: true } },
    } as const;
  }

  private extractHashtags(content: string): string[] {
    const tags = new Set<string>();
    let m: RegExpExecArray | null;
    HASHTAG_RE.lastIndex = 0;
    while ((m = HASHTAG_RE.exec(content))) {
      tags.add(m[2].toLowerCase());
    }
    return [...tags];
  }

  private async bumpHashtagCounts(tags: string[], delta: number) {
    if (!tags.length) return;
    await Promise.all(
      tags.map((tag) =>
        prisma.hashtag.upsert({
          where: { tag },
          create: { tag, postCount: Math.max(0, delta) },
          update: { postCount: { increment: delta } },
        }),
      ),
    );
  }

  private paginate(posts: any[], take: number) {
    let nextCursor: string | null = null;
    if (posts.length > take) {
      nextCursor = posts[take].id;
      posts = posts.slice(0, take);
    }
    return { items: posts, nextCursor };
  }
}
