import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";

@Injectable()
export class HashtagsService {
  async trending(take = 10) {
    const rows = await prisma.hashtag.findMany({
      orderBy: { postCount: "desc" },
      take,
    });
    return rows;
  }

  async posts(tag: string, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 20, 50);
    const tagRow = await prisma.hashtag.findUnique({ where: { tag } });
    if (!tagRow) return { items: [], nextCursor: null };
    const rows = await prisma.postHashtag.findMany({
      where: { hashtagId: tagRow.id },
      include: { post: { include: { user: { include: { profile: true } }, media: { include: { media: true } } } } },
      orderBy: { post: { createdAt: "desc" } },
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });
    let nextCursor: string | null = null;
    if (rows.length > take) { nextCursor = rows[take].id; rows.splice(take); }
    return { tag: tagRow, items: rows.map((r) => r.post), nextCursor };
  }
}
