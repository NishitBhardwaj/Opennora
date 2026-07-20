import { Controller, Get, Post, Delete, Param, Query, UseGuards } from "@nestjs/common";
import { BookmarksService } from "./bookmarks.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("bookmarks")
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Get()
  @Auth()
  list(@CurrentUser() user: JwtUser, @Query("cursor") cursor?: string, @Query("take") take?: string) {
    return this.bookmarksService.list(user, { cursor, take: take ? Number(take) : undefined });
  }

  @Post("post/:postId")
  @Auth()
  save(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.bookmarksService.save(user, postId);
  }

  @Delete("post/:postId")
  @Auth()
  unsave(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.bookmarksService.unsave(user, postId);
  }

  @Get("post/:postId/status")
  @Auth()
  status(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.bookmarksService.status(user, postId);
  }
}
