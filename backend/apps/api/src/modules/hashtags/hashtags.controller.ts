import { Controller, Get, Param, Query } from "@nestjs/common";
import { HashtagsService } from "./hashtags.service";
import { Auth } from "../../common/decorators/auth.decorator";

@Controller("hashtags")
export class HashtagsController {
  constructor(private readonly hashtagsService: HashtagsService) {}

  @Get("trending")
  @Auth()
  trending(@Query("take") take?: string) {
    return this.hashtagsService.trending(take ? Number(take) : 10);
  }

  @Get(":tag/posts")
  @Auth()
  posts(@Param("tag") tag: string, @Query("cursor") cursor?: string, @Query("take") take?: string) {
    return this.hashtagsService.posts(tag, { cursor, take: take ? Number(take) : undefined });
  }
}
