import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { CollectionsService } from "./product-collections.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("product-collections")
export class ProductCollectionsController {
  constructor(private readonly collections: CollectionsService) {}

  @Get()
  @Auth()
  list(@CurrentUser() user: JwtUser, @Query("cursor") cursor?: string, @Query("take") take?: string) {
    return this.collections.list(user, { cursor, take: take ? Number(take) : undefined });
  }

  @Post()
  @Auth()
  create(
    @CurrentUser() user: JwtUser,
    @Body() dto: { name: string; description?: string; coverColor?: string; storeRefId?: string; isPublic?: boolean },
  ) {
    return this.collections.create(user, dto);
  }

  @Post(":id/products")
  @Auth()
  add(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: { productRefId: string }) {
    return this.collections.addProduct(user, id, dto.productRefId);
  }

  @Delete(":id/products/:productRefId")
  @Auth()
  removeProduct(@CurrentUser() user: JwtUser, @Param("id") id: string, @Param("productRefId") productRefId: string) {
    return this.collections.removeProduct(user, id, productRefId);
  }

  @Delete(":id")
  @Auth()
  remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.collections.remove(user, id);
  }
}
