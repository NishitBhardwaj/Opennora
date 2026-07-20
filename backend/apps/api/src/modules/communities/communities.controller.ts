import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { CommunitiesService, GroupsService, ForumsService, EventsService } from "./communities.service";

@Controller("communities")
export class CommunitiesController {
  constructor(private readonly communities: CommunitiesService) {}

  @Get()
  @Auth()
  list(@Query() query: { category?: string; q?: string; cursor?: string; limit?: number }) {
    return this.communities.list(query);
  }

  @Get("c/:slug")
  @Auth()
  get(@Param("slug") slug: string) {
    return this.communities.getBySlug(slug);
  }

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.communities.create(user, body);
  }

  @Post("c/:slug/join")
  @Auth()
  join(@CurrentUser() user: JwtUser, @Param("slug") slug: string) {
    return this.communities.join(user, slug);
  }

  @Post("c/:slug/leave")
  @Auth()
  leave(@CurrentUser() user: JwtUser, @Param("slug") slug: string) {
    return this.communities.leave(user, slug);
  }

  @Get("c/:slug/posts")
  @Auth()
  posts(@Param("slug") slug: string, @Query() query: { cursor?: string; limit?: number }) {
    return this.communities.listPosts(slug, query);
  }

  @Post("c/:slug/posts")
  @Auth()
  createPost(@CurrentUser() user: JwtUser, @Param("slug") slug: string, @Body() body: any) {
    return this.communities.createPost(user, slug, body);
  }

  @Post("c/:slug/posts/:postId/vote")
  @Auth()
  vote(@Param("postId") postId: string, @Body() body: { dir: 1 | -1 }) {
    return this.communities.votePost(postId, body.dir);
  }
}

@Controller("groups")
export class GroupsController {
  constructor(private readonly groups: GroupsService) {}

  @Get()
  @Auth()
  list(@Query() query: { type?: string; q?: string }) {
    return this.groups.list(query);
  }

  @Get("g/:slug")
  @Auth()
  get(@Param("slug") slug: string) {
    return this.groups.getBySlug(slug);
  }

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.groups.create(user, body);
  }

  @Post("g/:slug/join")
  @Auth()
  join(@CurrentUser() user: JwtUser, @Param("slug") slug: string) {
    return this.groups.join(user, slug);
  }

  @Post("g/:slug/leave")
  @Auth()
  leave(@CurrentUser() user: JwtUser, @Param("slug") slug: string) {
    return this.groups.leave(user, slug);
  }

  @Get("g/:slug/posts")
  @Auth()
  posts(@Param("slug") slug: string, @Query() query: { cursor?: string; limit?: number }) {
    return this.groups.listPosts(slug, query);
  }

  @Post("g/:slug/posts")
  @Auth()
  createPost(@CurrentUser() user: JwtUser, @Param("slug") slug: string, @Body() body: any) {
    return this.groups.createPost(user, slug, body);
  }
}

@Controller("forums")
export class ForumsController {
  constructor(private readonly forums: ForumsService) {}

  @Get()
  @Auth()
  list(@Query() query: { category?: string; q?: string }) {
    return this.forums.list(query);
  }

  @Get("f/:slug")
  @Auth()
  get(@Param("slug") slug: string) {
    return this.forums.getBySlug(slug);
  }

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.forums.create(user, body);
  }

  @Post("f/:slug/threads")
  @Auth()
  createThread(@CurrentUser() user: JwtUser, @Param("slug") slug: string, @Body() body: any) {
    return this.forums.createThread(user, slug, body);
  }

  @Post("threads/:threadId/replies")
  @Auth()
  reply(@CurrentUser() user: JwtUser, @Param("threadId") threadId: string, @Body() body: { content: string }) {
    return this.forums.reply(user, threadId, body.content);
  }

  @Post("threads/:threadId/vote")
  @Auth()
  vote(@Param("threadId") threadId: string, @Body() body: { dir: 1 | -1 }) {
    return this.forums.voteThread(threadId, body.dir);
  }
}

@Controller("events")
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  @Auth()
  list(@Query() query: { upcoming?: boolean; q?: string }) {
    return this.events.list(query);
  }

  @Get(":id")
  @Auth()
  get(@Param("id") id: string) {
    return this.events.get(id);
  }

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.events.create(user, body);
  }

  @Post(":id/rsvp")
  @Auth()
  rsvp(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() body: { status: string }) {
    return this.events.rsvp(user, id, body.status);
  }
}
