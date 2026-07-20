import { Controller, Post, Param, Query, UseGuards } from "@nestjs/common";
import { SharesService } from "./shares.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("shares")
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  @Post("post/:postId")
  @Auth()
  share(
    @CurrentUser() user: JwtUser,
    @Param("postId") postId: string,
    @Query("platform") platform?: string,
  ) {
    return this.sharesService.share(user, postId, platform ?? "INTERNAL");
  }
}
