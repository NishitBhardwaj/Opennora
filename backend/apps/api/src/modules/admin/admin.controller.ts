import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsEnum, IsOptional } from "class-validator";
import type { SellerStatus, ProductStatus } from "@prisma/client";

class ModerateSellerDto {
  @IsEnum(["APPROVED", "REJECTED", "SUSPENDED", "BANNED"])
  status: SellerStatus;
}

class ModerateProductDto {
  @IsEnum(["APPROVED", "REJECTED", "HIDDEN", "FEATURED"])
  status: ProductStatus;
}

class CommissionDto {
  @IsOptional()
  rate?: number;
}

@Controller("admin")
export class AdminController {
  @Get("sellers")
  @Auth("ADMIN")
  pendingSellers(@Query("status") status?: string) {
    return prisma.seller.findMany({
      where: { status: (status as SellerStatus) ?? "PENDING" },
    });
  }

  @Post("sellers/:id/status")
  @Auth("ADMIN")
  moderateSeller(@Param("id") id: string, @Body() dto: ModerateSellerDto) {
    return prisma.seller.update({ where: { id }, data: { status: dto.status } });
  }

  @Get("products")
  @Auth("ADMIN")
  pendingProducts(@Query("status") status?: string) {
    return prisma.product.findMany({
      where: { status: (status as ProductStatus) ?? "PENDING" },
    });
  }

  @Post("products/:id/status")
  @Auth("ADMIN")
  moderateProduct(@Param("id") id: string, @Body() dto: ModerateProductDto) {
    return prisma.product.update({ where: { id }, data: { status: dto.status } });
  }

  @Post("commission")
  @Auth("ADMIN")
  setCommission(@Body() dto: CommissionDto) {
    // Platform-wide default; persisted on sellers individually at creation.
    return { defaultCommissionRate: dto.rate ?? 0.1 };
  }

  @Get("reports")
  @Auth("ADMIN")
  async reports() {
    const [sellers, products, orders, customers] = await Promise.all([
      prisma.seller.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.customer.count(),
    ]);
    const revenueAgg = await prisma.order.aggregate({
      _sum: { totalAmount: true },
    });
    return {
      sellers,
      products,
      orders,
      customers,
      totalRevenue: revenueAgg._sum.totalAmount ?? 0,
    };
  }
}
