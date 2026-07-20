import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { PostsService } from "./posts.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";

@Controller("posts")
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() dto: CreatePostDto) {
    return this.postsService.create(user, dto);
  }

  @Get("feed")
  @Auth()
  feed(
    @CurrentUser() user: JwtUser,
    @Query("cursor") cursor?: string,
    @Query("take") take?: string,
  ) {
    return this.postsService.feed(user, { cursor, take: take ? Number(take) : undefined });
  }

  @Get("explore")
  @Auth()
  explore(
    @CurrentUser() user: JwtUser,
    @Query("cursor") cursor?: string,
    @Query("take") take?: string,
  ) {
    return this.postsService.explore(user, { cursor, take: take ? Number(take) : undefined });
  }

  @Get("user/:username")
  @Auth()
  byUser(
    @CurrentUser() user: JwtUser,
    @Param("username") username: string,
    @Query("cursor") cursor?: string,
    @Query("take") take?: string,
  ) {
    return this.postsService.byUser(username, user.sub, {
      cursor,
      take: take ? Number(take) : undefined,
    });
  }

  @Get(":id")
  @Auth()
  getOne(@Param("id") id: string) {
    return this.postsService.getOne(id);
  }

  @Put(":id")
  @Auth()
  update(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: UpdatePostDto) {
    return this.postsService.update(user, id, dto);
  }

  @Delete(":id")
  @Auth()
  remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.postsService.remove(user, id);
  }
}
