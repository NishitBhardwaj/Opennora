import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { prisma } from "@openora/database";
import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";

class ShippingZoneDto {
  @IsString() name: string;
  @IsOptional() @IsArray() countries?: string[];
}

class ShippingRateDto {
  @IsString() zoneId: string;
  @IsString() method: string;
  @IsNumber() baseFee: number;
  @IsOptional() @IsNumber() perKg?: number;
  @IsOptional() @IsNumber() freeAbove?: number;
  @IsNumber() etaDays: number;
}

class ShipmentDto {
  @IsString() sellerOrderId: string;
  @IsOptional() @IsString() carrier?: string;
  @IsOptional() @IsString() trackingNumber?: string;
  @IsOptional() @IsString() labelUrl?: string;
  @IsOptional() @IsString() estimatedDelivery?: string;
}

@Controller("shipping")
export class ShippingController {
  @Get("zones")
  zones() {
    return prisma.shippingZone.findMany({ include: { rates: true } });
  }

  @Post("zones")
  createZone(@Body() dto: ShippingZoneDto) {
    return prisma.shippingZone.create({
      data: { name: dto.name, countries: (dto.countries ?? []) as object },
    });
  }

  @Post("rates")
  createRate(@Body() dto: ShippingRateDto) {
    return prisma.shippingRate.create({
      data: {
        zoneId: dto.zoneId,
        method: dto.method,
        baseFee: dto.baseFee,
        perKg: dto.perKg ?? 0,
        freeAbove: dto.freeAbove,
        etaDays: dto.etaDays,
      },
    });
  }

  @Post("shipments")
  createShipment(@Body() dto: ShipmentDto) {
    return prisma.shipment.create({
      data: {
        sellerOrderId: dto.sellerOrderId,
        carrier: dto.carrier,
        trackingNumber: dto.trackingNumber,
        labelUrl: dto.labelUrl,
        estimatedDelivery: dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : undefined,
      },
    });
  }

  @Get("shipments/:sellerOrderId")
  getShipment(@Param("sellerOrderId") sellerOrderId: string) {
    return prisma.shipment.findUnique({ where: { sellerOrderId } });
  }
}
