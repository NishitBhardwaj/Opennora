import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ReviewsShareService } from "./reviews-share.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("reviews")
export class ReviewsShareController {
  constructor(private readonly reviews: ReviewsShareService) {}

  @Post("share")
  @Auth()
  share(
    @CurrentUser() user: JwtUser,
    @Body() dto: { productRefId: string; reviewId?: string; rating: number; text?: string; createPost?: boolean },
  ) {
    return this.reviews.share(user, dto);
  }

  @Get("product/:productRefId")
  @Auth()
  list(@Param("productRefId") productRefId: string) {
    return this.reviews.listForProduct(productRefId);
  }
}
