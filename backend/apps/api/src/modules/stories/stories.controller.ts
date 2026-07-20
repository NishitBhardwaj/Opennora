import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { StoriesService } from "./stories.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { IsOptional, IsString, IsArray } from "class-validator";

class CreateStoryDto {
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() mediaId?: string;
  @IsOptional() @IsString() text?: string;
  @IsOptional() @IsString() bgColor?: string;
  @IsOptional() @IsString() pollQuestion?: string;
  @IsOptional() @IsString() pollOptions?: string;
  @IsOptional() @IsString() questionPrompt?: string;
  @IsOptional() @IsString() countdownTo?: string;
  @IsOptional() @IsString() musicTitle?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() privacy?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) hashtags?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) mentions?: string[];
  @IsOptional() @IsString() productRef?: string;
}

@Controller("stories")
export class StoriesController {
  constructor(private readonly stories: StoriesService) {}

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateStoryDto) {
    return this.stories.create(user, {
      ...dto,
      pollOptions: dto.pollOptions ? JSON.parse(dto.pollOptions) : undefined,
    });
  }

  @Get("feed")
  @Auth()
  feed(@CurrentUser() user: JwtUser) {
    return this.stories.feed(user);
  }

  @Get("user/:username")
  @Auth()
  byUser(@Param("username") username: string) {
    return this.stories.byUser(username);
  }

  @Post(":id/view")
  @Auth()
  view(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.stories.view(user, id);
  }

  @Post(":id/react")
  @Auth()
  react(@CurrentUser() user: JwtUser, @Param("id") id: string, @Query("emoji") emoji = "❤️") {
    return this.stories.react(user, id, emoji);
  }

  @Post(":id/reply")
  @Auth()
  reply(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() body: { content: string }) {
    return this.stories.reply(user, id, body.content);
  }

  @Delete(":id")
  @Auth()
  remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.stories.remove(user, id);
  }
}
