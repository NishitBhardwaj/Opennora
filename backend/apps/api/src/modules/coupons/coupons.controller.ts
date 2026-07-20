import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { CreateCouponDto, ValidateCouponDto } from "./dto/coupon.dto";

@Controller("coupons")
export class CouponsController {
  @Get()
  list(@Query("scope") scope?: string) {
    return prisma.coupon.findMany({ where: { scope: (scope as any) ?? undefined } });
  }

  @Post()
  @Auth("ADMIN", "SELLER")
  async create(@CurrentUser() user: JwtUser, @Body() dto: CreateCouponDto) {
    // Sellers can only create SELLER-scoped coupons for their own store.
    if (user.role === "SELLER") {
      const seller = await prisma.seller.findUnique({
        where: { userId: user.sub },
      });
      if (!seller) return { error: "Seller profile not found" };
      return prisma.coupon.create({
        data: { ...dto, scope: "SELLER", sellerId: seller.id },
      });
    }
    return prisma.coupon.create({ data: dto });
  }

  @Post("validate")
  async validate(@Body() dto: ValidateCouponDto) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: dto.code },
    });
    if (!coupon || !coupon.isActive) {
      return { valid: false, reason: "Invalid or inactive coupon" };
    }
    if (coupon.minCartValue && dto.subtotal < coupon.minCartValue) {
      return { valid: false, reason: "Minimum cart value not met" };
    }
    let discount = 0;
    if (coupon.type === "PERCENTAGE") {
      discount = (dto.subtotal * coupon.value) / 100;
    } else if (coupon.type === "FLAT") {
      discount = Math.min(coupon.value, dto.subtotal);
    } else if (coupon.type === "FREE_SHIPPING") {
      discount = 0; // applied to shipping at checkout
    }
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    return { valid: true, discount, coupon };
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return prisma.coupon.findUnique({ where: { id } });
  }
}
