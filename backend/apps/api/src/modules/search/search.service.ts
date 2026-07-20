import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";

@Injectable()
export class SearchService {
  categories() {
    return [
      { key: "users", label: "Users" },
      { key: "posts", label: "Posts" },
      { key: "products", label: "Products" },
      { key: "jobs", label: "Jobs" },
      { key: "companies", label: "Companies" },
      { key: "groups", label: "Groups" },
      { key: "communities", label: "Communities" },
    ];
  }

  private contains(q: string) {
    return { contains: q, mode: "insensitive" as const };
  }

  async search(q: string, scope?: "all" | "users" | "posts" | "hashtags") {
    const query = q.trim();
    if (!query) {
      return { query, categories: this.categories().map((c) => ({ ...c, count: 0 })), results: [] };
    }

    const doUsers = !scope || scope === "all" || scope === "users";
    const doPosts = !scope || scope === "all" || scope === "posts";
    const doTags = !scope || scope === "all" || scope === "hashtags";

    const [users, posts, hashtags] = await Promise.all([
      doUsers
        ? prisma.profile.findMany({
            where: {
              OR: [
                { username: this.contains(query) },
                { displayName: this.contains(query) },
                { bio: this.contains(query) },
              ],
            },
            include: { user: true },
            take: 10,
          })
        : Promise.resolve([]),
      doPosts
        ? prisma.post.findMany({
            where: {
              OR: [{ content: this.contains(query) }, { productRef: this.contains(query) }],
            },
            include: { user: { include: { profile: true } } },
            orderBy: { createdAt: "desc" },
            take: 10,
          })
        : Promise.resolve([]),
      doTags
        ? prisma.hashtag.findMany({ where: { tag: this.contains(query) }, orderBy: { postCount: "desc" }, take: 10 })
        : Promise.resolve([]),
    ]);

    return {
      query,
      scope: scope ?? "all",
      users,
      posts,
      hashtags,
    };
  }
}
