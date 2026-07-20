import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { UpdateSellerProfileDto } from "./dto/update-seller.dto";

@Controller("sellers")
export class SellersController {
  @Get("me")
  @Auth("SELLER")
  async myStore(@CurrentUser() user: JwtUser) {
    return prisma.seller.findUnique({
      where: { userId: user.sub },
      include: {
        _count: { select: { products: true, followers: true } },
      },
    });
  }

  @Patch("me")
  @Auth("SELLER")
  async updateProfile(
    @CurrentUser() user: JwtUser,
    @Body() dto: UpdateSellerProfileDto,
  ) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) {
      return { error: "Seller profile not found" };
    }
    return prisma.seller.update({ where: { id: seller.id }, data: dto });
  }

  @Get(":slug")
  async publicStore(@Param("slug") slug: string) {
    return prisma.seller.findUnique({
      where: { slug },
      select: {
        id: true,
        storeName: true,
        slug: true,
        logoUrl: true,
        bannerUrl: true,
        about: true,
        rating: true,
        followerCount: true,
        products: {
          where: { status: "APPROVED" },
          take: 50,
          select: { id: true, name: true, slug: true, basePrice: true, images: true },
        },
      },
    });
  }
}
