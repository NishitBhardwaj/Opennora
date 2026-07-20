import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class BookmarksService {
  async list(user: JwtUser, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 20, 50);
    const rows = await prisma.savedPost.findMany({
      where: { userId: user.sub },
      include: { post: { include: { user: { include: { profile: true } }, media: { include: { media: true } } } } },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });
    let nextCursor: string | null = null;
    if (rows.length > take) { nextCursor = rows[take].id; rows.splice(take); }
    return { items: rows.map((r) => r.post), nextCursor };
  }

  async save(user: JwtUser, postId: string) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException("Post not found");
    await prisma.savedPost.upsert({
      where: { userId_postId: { userId: user.sub, postId } },
      create: { userId: user.sub, postId },
      update: {},
    });
    return { saved: true };
  }

  async unsave(user: JwtUser, postId: string) {
    await prisma.savedPost.deleteMany({ where: { userId: user.sub, postId } });
    return { saved: false };
  }

  async status(user: JwtUser, postId: string) {
    const s = await prisma.savedPost.findUnique({ where: { userId_postId: { userId: user.sub, postId } } });
    return { saved: Boolean(s) };
  }
}
