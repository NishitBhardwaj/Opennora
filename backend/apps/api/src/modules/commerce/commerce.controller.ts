import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { uid } from "@openora/utils";
import { IsArray, IsOptional, IsString } from "class-validator";

class AuctionDto {
  @IsString() productId: string;
  startPrice: number;
  @IsOptional() reservePrice?: number;
  @IsString() startsAt: string;
  @IsString() endsAt: string;
}

class BidDto {
  amount: number;
}

class WholesaleDto {
  @IsString() productId: string;
  minQty: number;
  @IsOptional() moq?: number;
  @IsOptional() @IsArray() tierPrices?: { qty: number; price: number }[];
}

class GiftCardDto {
  initialValue: number;
  @IsOptional() @IsString() recipientEmail?: string;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() expiresAt?: string;
}

class MembershipDto {
  @IsString() planId: string;
}

@Controller("commerce")
export class CommerceController {
  // ---- Auctions ----
  @Post("auctions")
  @Auth("SELLER", "ADMIN")
  createAuction(@Body() dto: AuctionDto) {
    return prisma.auction.create({
      data: {
        productId: dto.productId,
        startPrice: dto.startPrice,
        reservePrice: dto.reservePrice,
        currentBid: dto.startPrice,
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt),
        status: "SCHEDULED",
      },
    });
  }

  @Get("auctions")
  auctions() {
    return prisma.auction.findMany({ where: { status: { not: "SETTLED" } } });
  }

  @Get("auctions/:id")
  auction(@Param("id") id: string) {
    return prisma.auction.findUnique({
      where: { id },
      include: { bids: { orderBy: { amount: "desc" } } },
    });
  }

  @Post("auctions/:id/bid")
  @Auth()
  async bid(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: BidDto) {
    const auction = await prisma.auction.findUnique({ where: { id } });
    if (!auction) return { error: "Auction not found" };
    if (auction.status !== "LIVE") return { error: "Auction not live" };
    if (dto.amount <= auction.currentBid) return { error: "Bid too low" };
    await prisma.auctionBid.create({
      data: { auctionId: id, bidderId: user.sub, amount: dto.amount },
    });
    return prisma.auction.update({
      where: { id },
      data: { currentBid: dto.amount, highestBidderId: user.sub },
    });
  }

  // ---- Wholesale / B2B ----
  @Post("wholesale")
  @Auth("SELLER", "ADMIN")
  createWholesale(@Body() dto: WholesaleDto) {
    return prisma.wholesaleListing.create({
      data: {
        productId: dto.productId,
        minQty: dto.minQty,
        moq: dto.moq ?? dto.minQty,
        tierPrices: (dto.tierPrices ?? []) as object,
      },
    });
  }

  @Get("wholesale")
  wholesale() {
    return prisma.wholesaleListing.findMany();
  }

  // ---- Digital products ----
  @Post("digital")
  @Auth("SELLER", "ADMIN")
  createDigital(
    @Body()
    body: { productId: string; fileUrl?: string; licenseKey?: string; downloadLimit?: number; accessDays?: number },
  ) {
    return prisma.digitalProduct.create({
      data: {
        productId: body.productId,
        fileUrl: body.fileUrl,
        licenseKey: body.licenseKey ?? uid(),
        downloadLimit: body.downloadLimit ?? 5,
        accessDays: body.accessDays,
      },
    });
  }

  // ---- Gift cards ----
  @Post("gift-cards")
  @Auth()
  async createGiftCard(@CurrentUser() user: JwtUser, @Body() dto: GiftCardDto) {
    const code = `GC-${uid().slice(0, 10).toUpperCase()}`;
    return prisma.giftCard.create({
      data: {
        code,
        initialValue: dto.initialValue,
        balance: dto.initialValue,
        currency: dto.currency ?? "USD",
        purchaserId: user.sub,
        recipientEmail: dto.recipientEmail,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });
  }

  @Get("gift-cards/:code")
  giftCard(@Param("code") code: string) {
    return prisma.giftCard.findUnique({ where: { code } });
  }

  // ---- Membership (Prime-style) ----
  @Post("membership/plans")
  @Auth("ADMIN", "STAFF")
  createPlan(@Body() body: { name: string; price: number; perks?: string[]; freeShipping?: boolean }) {
    return prisma.membershipPlan.create({
      data: {
        name: body.name,
        price: body.price,
        perks: (body.perks ?? []) as object,
        freeShipping: body.freeShipping ?? true,
      },
    });
  }

  @Get("membership/plans")
  plans() {
    return prisma.membershipPlan.findMany();
  }

  @Post("membership/subscribe")
  @Auth()
  subscribe(@CurrentUser() user: JwtUser, @Body() dto: MembershipDto) {
    return prisma.membership.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub, planId: dto.planId, status: "ACTIVE" },
      update: { planId: dto.planId, status: "ACTIVE", endsAt: undefined },
    });
  }

  @Get("membership/me")
  @Auth()
  mine(@CurrentUser() user: JwtUser) {
    return prisma.membership.findUnique({ where: { userId: user.sub } });
  }
}
