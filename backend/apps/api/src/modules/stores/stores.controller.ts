import { Controller, Get, Post, Delete, Param, UseGuards } from "@nestjs/common";
import { StoresService } from "./stores.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("stores")
export class StoresController {
  constructor(private readonly stores: StoresService) {}

  @Post(":sellerId/follow")
  @Auth()
  follow(@CurrentUser() user: JwtUser, @Param("sellerId") sellerId: string) {
    return this.stores.follow(user, sellerId);
  }

  @Delete(":sellerId/follow")
  @Auth()
  unfollow(@CurrentUser() user: JwtUser, @Param("sellerId") sellerId: string) {
    return this.stores.unfollow(user, sellerId);
  }

  @Get(":sellerId/status")
  @Auth()
  status(@CurrentUser() user: JwtUser, @Param("sellerId") sellerId: string) {
    return this.stores.status(user, sellerId);
  }

  @Get(":sellerId/followers")
  @Auth()
  followers(@Param("sellerId") sellerId: string) {
    return this.stores.followers(sellerId);
  }

  @Get("slug/:slug")
  @Auth()
  bySlug(@Param("slug") slug: string) {
    return this.stores.getBySlug(slug);
  }
}
