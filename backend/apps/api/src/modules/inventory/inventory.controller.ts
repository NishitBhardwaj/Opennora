import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsInt, IsOptional, IsString, Min } from "class-validator";
import { uid } from "@openora/utils";

class CreateWarehouseDto {
  @IsString() name: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() isDefault?: boolean;
}

class BulkStockDto {
  items: { productId: string; quantity: number; warehouseId?: string }[];
}

class InventoryAdjustDto {
  @IsString() productId: string;
  @IsInt() change: number;
  @IsString() reason: string; // RESTOCK | ADJUST | RETURN
  @IsOptional() @IsString() warehouseId?: string;
}

export function generateSku(prefix: string): string {
  return `${prefix}-${uid().toUpperCase()}`;
}

@Controller("inventory")
export class InventoryController {
  @Get("warehouses")
  @Auth("SELLER")
  async warehouses(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return [];
    return prisma.warehouse.findMany({ where: { sellerId: seller.id } });
  }

  @Post("warehouses")
  @Auth("SELLER")
  async createWarehouse(@CurrentUser() user: JwtUser, @Body() dto: CreateWarehouseDto) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.warehouse.create({
      data: { sellerId: seller.id, name: dto.name, location: dto.location, isDefault: dto.isDefault },
    });
  }

  @Post("bulk")
  @Auth("SELLER")
  async bulkUpdate(@CurrentUser() user: JwtUser, @Body() dto: BulkStockDto) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return { error: "Seller profile not found" };
    for (const item of dto.items) {
      await prisma.inventory.upsert({
        where: {
          productId_variantId_warehouseId: {
            productId: item.productId,
            variantId: null,
            warehouseId: item.warehouseId ?? null,
          } as any,
        },
        create: {
          productId: item.productId,
          warehouseId: item.warehouseId,
          quantity: item.quantity,
        },
        update: { quantity: item.quantity },
      });
      await prisma.inventoryLog.create({
        data: {
          productId: item.productId,
          warehouseId: item.warehouseId,
          change: item.quantity,
          reason: "RESTOCK",
        },
      });
    }
    return { updated: dto.items.length };
  }

  @Post("adjust")
  @Auth("SELLER")
  async adjust(@CurrentUser() user: JwtUser, @Body() dto: InventoryAdjustDto) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return { error: "Seller profile not found" };
    await prisma.inventory.updateMany({
      where: { productId: dto.productId, warehouseId: dto.warehouseId },
      data: { quantity: { increment: dto.change } },
    });
    return prisma.inventoryLog.create({
      data: {
        productId: dto.productId,
        warehouseId: dto.warehouseId,
        change: dto.change,
        reason: dto.reason,
      },
    });
  }

  @Get("low-stock")
  @Auth("SELLER")
  async lowStock(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return [];
    const products = await prisma.product.findMany({
      where: { sellerId: seller.id },
      select: { id: true, name: true, inventory: true },
    });
    return products.filter((p) =>
      p.inventory.some((i) => i.quantity <= i.lowStockThreshold),
    );
  }

  @Get("history/:productId")
  @Auth("SELLER")
  history(@CurrentUser() _user: JwtUser, @Param("productId") productId: string) {
    return prisma.inventoryLog.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
    });
  }

  @Get("sku/:prefix")
  generate(@Param("prefix") prefix: string) {
    return { sku: generateSku(prefix ?? "SKU") };
  }
}
