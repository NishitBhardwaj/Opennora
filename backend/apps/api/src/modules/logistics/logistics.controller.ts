import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsArray, IsBoolean, IsOptional, IsString } from "class-validator";

class FulfillmentCenterDto {
  @IsString() name: string;
  @IsString() region: string;
  @IsOptional() @IsBoolean() isPlatformOwned?: boolean;
  @IsOptional() @IsString() address?: string;
  @IsOptional() capacityUnits?: number;
}

class DeliveryPartnerDto {
  @IsString() name: string;
  @IsString() code: string;
  @IsOptional() @IsString() apiBaseUrl?: string;
}

class SyncDto {
  @IsString() productId: string;
  @IsString() channel: string;
  @IsOptional() @IsString() externalSku?: string;
  @IsOptional() payload?: Record<string, unknown>;
}

class FulfillOrderDto {
  @IsString() orderId: string;
  @IsOptional() @IsString() centerId?: string;
}

@Controller("logistics")
export class LogisticsController {
  @Post("centers")
  @Auth("ADMIN", "STAFF")
  createCenter(@Body() dto: FulfillmentCenterDto) {
    return prisma.fulfillmentCenter.create({
      data: {
        name: dto.name,
        region: dto.region,
        isPlatformOwned: dto.isPlatformOwned ?? true,
        address: dto.address,
        capacityUnits: dto.capacityUnits ?? 0,
      },
    });
  }

  @Get("centers")
  centers() {
    return prisma.fulfillmentCenter.findMany();
  }

  @Post("delivery-partners")
  @Auth("ADMIN", "STAFF")
  createPartner(@Body() dto: DeliveryPartnerDto) {
    return prisma.deliveryPartner.create({
      data: { name: dto.name, code: dto.code, apiBaseUrl: dto.apiBaseUrl },
    });
  }

  @Get("delivery-partners")
  partners() {
    return prisma.deliveryPartner.findMany({ where: { active: true } });
  }

  @Post("sync")
  @Auth("SELLER", "ADMIN")
  async sync(@CurrentUser() user: JwtUser, @Body() dto: SyncDto) {
    const product = await prisma.product.findUnique({ where: { id: dto.productId } });
    if (!product) return { error: "Product not found" };
    return prisma.inventorySync.upsert({
      where: {
        productId_channel: { productId: dto.productId, channel: dto.channel },
      },
      create: {
        productId: dto.productId,
        channel: dto.channel,
        externalSku: dto.externalSku,
        source: user.role === "SELLER" ? "SELLER" : "MARKETPLACE",
        status: "SYNCING",
        payload: (dto.payload ?? {}) as object,
      },
      update: { status: "OK", lastSyncedAt: new Date(), payload: (dto.payload ?? {}) as object },
    });
  }

  @Get("sync/:productId")
  syncStatus(@Param("productId") productId: string) {
    return prisma.inventorySync.findMany({ where: { productId } });
  }

  @Post("fulfill")
  @Auth("ADMIN", "STAFF", "SELLER")
  async fulfill(@Body() dto: FulfillOrderDto) {
    // FBA-style: create a fulfillment order and mark as PICKED.
    return prisma.fulfillmentOrder.create({
      data: {
        orderId: dto.orderId,
        centerId: dto.centerId,
        status: "PICKED",
      },
    });
  }

  @Post("fulfill/:id/ship")
  @Auth("ADMIN", "STAFF")
  async ship(
    @Param("id") id: string,
    @Body() body: { carrier: string; trackingNumber: string },
  ) {
    return prisma.fulfillmentOrder.update({
      where: { id },
      data: { status: "SHIPPED", carrier: body.carrier, trackingNumber: body.trackingNumber },
    });
  }
}
