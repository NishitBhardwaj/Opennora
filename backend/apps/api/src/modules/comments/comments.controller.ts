import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import { CommentsService, CreateCommentDto } from "./comments.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get("post/:postId")
  @Auth()
  list(@Param("postId") postId: string) {
    return this.commentsService.list(postId);
  }

  @Post("post/:postId")
  @Auth()
  create(@CurrentUser() user: JwtUser, @Param("postId") postId: string, @Body() dto: CreateCommentDto) {
    return this.commentsService.create(user, postId, dto);
  }

  @Put(":id")
  @Auth()
  update(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: CreateCommentDto) {
    return this.commentsService.update(user, id, dto.content);
  }

  @Delete(":id")
  @Auth()
  remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.commentsService.remove(user, id);
  }

  @Post(":id/like")
  @Auth()
  like(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.commentsService.like(user, id);
  }

  @Delete(":id/like")
  @Auth()
  unlike(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.commentsService.unlike(user, id);
  }
}
