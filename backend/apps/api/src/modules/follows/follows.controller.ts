import { Controller, Get, Param, Post, Delete, Query, UseGuards } from "@nestjs/common";
import { FollowsService } from "./follows.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("follows")
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(":username")
  @Auth()
  follow(@CurrentUser() user: JwtUser, @Param("username") username: string) {
    return this.followsService.follow(user, username);
  }

  @Delete(":username")
  @Auth()
  unfollow(@CurrentUser() user: JwtUser, @Param("username") username: string) {
    return this.followsService.unfollow(user, username);
  }

  @Get(":username/status")
  @Auth()
  status(@CurrentUser() user: JwtUser, @Param("username") username: string) {
    return this.followsService.status(user, username);
  }

  @Get(":username/:kind")
  @Auth()
  list(
    @Param("username") username: string,
    @Param("kind") kind: "followers" | "following",
  ) {
    if (kind !== "followers" && kind !== "following") {
      return { error: "invalid kind" };
    }
    return this.followsService.list(username, kind);
  }

  @Get("suggested/for-you")
  @Auth()
  suggested(@CurrentUser() user: JwtUser, @Query("take") take?: string) {
    return this.followsService.suggested(user, take ? Number(take) : 5);
  }
}
