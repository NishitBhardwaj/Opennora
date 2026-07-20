import { Controller, Post, Delete, Get, Param, UseGuards } from "@nestjs/common";
import { LikesService } from "./likes.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("likes")
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post("post/:postId")
  @Auth()
  like(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.likesService.like(user, postId);
  }

  @Delete("post/:postId")
  @Auth()
  unlike(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.likesService.unlike(user, postId);
  }

  @Get("post/:postId/status")
  @Auth()
  status(@CurrentUser() user: JwtUser, @Param("postId") postId: string) {
    return this.likesService.status(user, postId);
  }
}
