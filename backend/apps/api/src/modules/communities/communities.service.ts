import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class CommunitiesService {
  async list(query: { category?: string; q?: string; cursor?: string; limit?: number }) {
    const where: any = {};
    if (query.category) where.category = query.category;
    if (query.q) where.name = { contains: query.q, mode: "insensitive" };
    const take = Math.min(query.limit ?? 20, 50);
    const items = await prisma.community.findMany({
      where,
      include: { createdBy: { include: { profile: true } }, _count: { select: { members: true, posts: true } } },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
    const hasMore = items.length > take;
    return { items: items.slice(0, take), nextCursor: hasMore ? items[take - 1].id : null };
  }

  async getBySlug(slug: string) {
    const community = await prisma.community.findUnique({
      where: { slug },
      include: {
        createdBy: { include: { profile: true } },
        members: { take: 12, include: { user: { include: { profile: true } } } },
        _count: { select: { members: true, posts: true } },
      },
    });
    if (!community) throw new NotFoundException("Community not found");
    return community;
  }

  async create(user: JwtUser, data: { name: string; description?: string; category?: string; isPrivate?: boolean; rules?: any }) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return prisma.community.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        category: data.category,
        isPrivate: !!data.isPrivate,
        rules: data.rules,
        createdById: user.sub,
        members: { create: { userId: user.sub, role: "ADMIN" } },
      },
      include: { members: true },
    });
  }

  async join(user: JwtUser, slug: string) {
    const community = await this.bySlug(slug);
    if (community.isPrivate) throw new BadRequestException("This community is private");
    return prisma.communityMember.upsert({
      where: { communityId_userId: { communityId: community.id, userId: user.sub } },
      create: { communityId: community.id, userId: user.sub, role: "MEMBER" },
      update: { banned: false, muted: false },
    });
  }

  async leave(user: JwtUser, slug: string) {
    const community = await this.bySlug(slug);
    const member = await prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId: community.id, userId: user.sub } },
    });
    if (member?.role === "ADMIN") throw new BadRequestException("Admin cannot leave");
    return prisma.communityMember.delete({
      where: { communityId_userId: { communityId: community.id, userId: user.sub } },
    });
  }

  private async bySlug(slug: string) {
    const community = await prisma.community.findUnique({ where: { slug } });
    if (!community) throw new NotFoundException("Community not found");
    return community;
  }

  // Community Posts
  async listPosts(slug: string, query: { cursor?: string; limit?: number }) {
    const community = await this.bySlug(slug);
    const take = Math.min(query.limit ?? 20, 50);
    const posts = await prisma.communityPost.findMany({
      where: { communityId: community.id, status: "PUBLISHED" },
      include: { author: { include: { profile: true } } },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
    const hasMore = posts.length > take;
    return { items: posts.slice(0, take), nextCursor: hasMore ? posts[take - 1].id : null };
  }

  async createPost(user: JwtUser, slug: string, data: { title?: string; content: string; flair?: string }) {
    const community = await this.bySlug(slug);
    const member = await prisma.communityMember.findUnique({
      where: { communityId_userId: { communityId: community.id, userId: user.sub } },
    });
    if (!member || member.banned || member.muted) throw new ForbiddenException("Not allowed to post");
    return prisma.communityPost.create({
      data: { communityId: community.id, authorId: user.sub, title: data.title, content: data.content, flair: data.flair },
      include: { author: { include: { profile: true } } },
    });
  }

  async votePost(postId: string, dir: 1 | -1) {
    const post = await prisma.communityPost.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException("Post not found");
    return prisma.communityPost.update({
      where: { id: postId },
      data: dir === 1 ? { upvotes: { increment: 1 } } : { downvotes: { increment: 1 } },
    });
  }
}

@Injectable()
export class GroupsService {
  async list(query: { type?: string; q?: string }) {
    const where: any = {};
    if (query.type) where.type = query.type;
    if (query.q) where.name = { contains: query.q, mode: "insensitive" };
    return prisma.group.findMany({
      where,
      include: { createdBy: { include: { profile: true } }, _count: { select: { members: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async getBySlug(slug: string) {
    const group = await prisma.group.findUnique({
      where: { slug },
      include: {
        createdBy: { include: { profile: true } },
        members: { take: 12, include: { user: { include: { profile: true } } } },
        _count: { select: { members: true, posts: true, events: true } },
      },
    });
    if (!group) throw new NotFoundException("Group not found");
    return group;
  }

  async create(user: JwtUser, data: { name: string; description?: string; type?: string }) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return prisma.group.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        type: data.type ?? "PUBLIC",
        createdById: user.sub,
        members: { create: { userId: user.sub, role: "ADMIN" } },
      },
      include: { members: true },
    });
  }

  async join(user: JwtUser, slug: string) {
    const group = await this.bySlug(slug);
    if (group.type === "PRIVATE" || group.type === "INVITE_ONLY") {
      throw new BadRequestException("This group requires approval");
    }
    return prisma.groupMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId: user.sub } },
      create: { groupId: group.id, userId: user.sub, role: "MEMBER" },
      update: { banned: false, muted: false },
    });
  }

  async leave(user: JwtUser, slug: string) {
    const group = await this.bySlug(slug);
    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: group.id, userId: user.sub } },
    });
    if (member?.role === "ADMIN") throw new BadRequestException("Admin cannot leave");
    return prisma.groupMember.delete({
      where: { groupId_userId: { groupId: group.id, userId: user.sub } },
    });
  }

  private async bySlug(slug: string) {
    const group = await prisma.group.findUnique({ where: { slug } });
    if (!group) throw new NotFoundException("Group not found");
    return group;
  }

  async listPosts(slug: string, query: { cursor?: string; limit?: number }) {
    const group = await this.bySlug(slug);
    const take = Math.min(query.limit ?? 20, 50);
    const posts = await prisma.groupPost.findMany({
      where: { groupId: group.id },
      include: { author: { include: { profile: true } } },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
    const hasMore = posts.length > take;
    return { items: posts.slice(0, take), nextCursor: hasMore ? posts[take - 1].id : null };
  }

  async createPost(user: JwtUser, slug: string, data: { content: string }) {
    const group = await this.bySlug(slug);
    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: group.id, userId: user.sub } },
    });
    if (!member || member.banned || member.muted) throw new ForbiddenException("Not allowed to post");
    return prisma.groupPost.create({
      data: { groupId: group.id, authorId: user.sub, content: data.content },
      include: { author: { include: { profile: true } } },
    });
  }
}

@Injectable()
export class ForumsService {
  async list(query: { category?: string; q?: string }) {
    const where: any = {};
    if (query.category) where.category = query.category;
    if (query.q) where.name = { contains: query.q, mode: "insensitive" };
    return prisma.forum.findMany({
      where,
      include: { createdBy: { include: { profile: true } }, _count: { select: { threads: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async getBySlug(slug: string) {
    const forum = await prisma.forum.findUnique({
      where: { slug },
      include: { threads: { orderBy: [{ pinned: "desc" }, { createdAt: "desc" }], include: { author: { include: { profile: true } }, _count: { select: { replies: true } } } } },
    });
    if (!forum) throw new NotFoundException("Forum not found");
    return forum;
  }

  async create(user: JwtUser, data: { name: string; description?: string; category?: string }) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return prisma.forum.create({ data: { name: data.name, slug, description: data.description, category: data.category, createdById: user.sub } });
  }

  async createThread(user: JwtUser, slug: string, data: { title: string; content: string; tags?: string[] }) {
    const forum = await prisma.forum.findUnique({ where: { slug } });
    if (!forum) throw new NotFoundException("Forum not found");
    return prisma.forumThread.create({
      data: { forumId: forum.id, authorId: user.sub, title: data.title, content: data.content, tags: data.tags ?? [] },
      include: { author: { include: { profile: true } } },
    });
  }

  async reply(user: JwtUser, threadId: string, content: string) {
    const thread = await prisma.forumThread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException("Thread not found");
    return prisma.forumReply.create({ data: { threadId, authorId: user.sub, content }, include: { author: { include: { profile: true } } } });
  }

  async voteThread(threadId: string, dir: 1 | -1) {
    const thread = await prisma.forumThread.findUnique({ where: { id: threadId } });
    if (!thread) throw new NotFoundException("Thread not found");
    return prisma.forumThread.update({ where: { id: threadId }, data: { upvotes: { increment: dir } } });
  }
}

@Injectable()
export class EventsService {
  async list(query: { upcoming?: boolean; q?: string }) {
    const where: any = {};
    if (query.upcoming) where.startsAt = { gte: new Date() };
    if (query.q) where.title = { contains: query.q, mode: "insensitive" };
    return prisma.event.findMany({
      where,
      include: { createdBy: { include: { profile: true } }, group: true, company: true, _count: { select: { attendees: true } } },
      orderBy: { startsAt: "asc" },
    });
  }

  async get(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: { createdBy: { include: { profile: true } }, group: true, company: true, attendees: { include: { user: { include: { profile: true } } } } },
    });
    if (!event) throw new NotFoundException("Event not found");
    return event;
  }

  async create(user: JwtUser, data: any) {
    return prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        bannerMediaId: data.bannerMediaId,
        startsAt: new Date(data.startsAt),
        endsAt: data.endsAt ? new Date(data.endsAt) : null,
        online: !!data.online,
        venue: data.venue,
        onlineLink: data.onlineLink,
        groupId: data.groupId,
        companyId: data.companyId,
        createdById: user.sub,
      },
    });
  }

  async rsvp(user: JwtUser, id: string, status: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException("Event not found");
    return prisma.eventAttendee.upsert({
      where: { eventId_userId: { eventId: id, userId: user.sub } },
      create: { eventId: id, userId: user.sub, status },
      update: { status },
    });
  }
}
