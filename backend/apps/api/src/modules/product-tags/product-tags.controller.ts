import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ProductTagsService } from "./product-tags.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("products")
export class ProductTagsController {
  constructor(private readonly tags: ProductTagsService) {}

  @Post("reference")
  @Auth()
  upsert(@Body() dto: {
    productId: string;
    name: string;
    slug?: string;
    price: number;
    currency?: string;
    imageUrl?: string;
    sellerId: string;
    sellerName?: string;
    rating?: number;
    reviewCount?: number;
  }) {
    return this.tags.upsertProductRef(dto);
  }

  @Get(":productId/preview")
  @Auth()
  preview(@Param("productId") productId: string) {
    return this.tags.preview(productId);
  }

  @Post("tag")
  @Auth()
  tag(@Body() dto: {
    productRefId: string;
    postId?: string;
    reelId?: string;
    storyId?: string;
    posX?: number;
    posY?: number;
  }) {
    return this.tags.tag(dto);
  }

  @Get(":kind/:id/tags")
  @Auth()
  list(@Param("kind") kind: "post" | "reel" | "story", @Param("id") id: string) {
    return this.tags.listForContent(kind, id);
  }

  @Delete("tag/:id")
  @Auth()
  remove(@Param("id") id: string) {
    return this.tags.remove(id);
  }
}
