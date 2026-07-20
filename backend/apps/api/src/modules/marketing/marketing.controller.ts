import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsArray, IsOptional, IsString } from "class-validator";
import { uid } from "@openora/utils";

class CreateAffiliateDto {
  @IsOptional() @IsString() tier?: string;
  @IsOptional() commissionRate?: number;
}

class CreateCampaignDto {
  @IsString() type: "EMAIL" | "PUSH" | "SMS" | "IN_APP";
  @IsString() name: string;
  @IsOptional() @IsString() subject?: string;
  @IsString() body: string;
  @IsOptional() segment?: Record<string, unknown>;
  @IsOptional() scheduledAt?: string;
}

@Controller("marketing")
export class MarketingController {
  @Post("affiliate")
  @Auth()
  async becomeAffiliate(@CurrentUser() user: JwtUser, @Body() dto: CreateAffiliateDto) {
    return prisma.affiliate.upsert({
      where: { userId: user.sub },
      create: {
        userId: user.sub,
        code: uid().slice(0, 8).toUpperCase(),
        tier: dto.tier ?? "standard",
        commissionRate: dto.commissionRate ?? 0.05,
      },
      update: { tier: dto.tier ?? "standard" },
    });
  }

  @Get("affiliate/me")
  @Auth()
  me(@CurrentUser() user: JwtUser) {
    return prisma.affiliate.findUnique({ where: { userId: user.sub } });
  }

  @Get("affiliate/referrals")
  @Auth()
  referrals(@CurrentUser() user: JwtUser) {
    return prisma.affiliateReferral.findMany({
      where: { affiliate: { userId: user.sub } },
    });
  }

  @Post("referral")
  @Auth()
  async createReferral(@CurrentUser() user: JwtUser) {
    return prisma.referralCode.create({
      data: { referrerId: user.sub, code: uid().slice(0, 8).toUpperCase() },
    });
  }

  @Get("loyalty/tiers")
  tiers() {
    return prisma.loyaltyTier.findMany();
  }

  @Post("campaigns")
  @Auth("ADMIN", "STAFF")
  async createCampaign(@Body() dto: CreateCampaignDto) {
    return prisma.campaign.create({
      data: {
        type: dto.type,
        name: dto.name,
        subject: dto.subject,
        body: dto.body,
        segment: (dto.segment ?? {}) as object,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
        status: dto.scheduledAt ? "SCHEDULED" : "DRAFT",
      },
    });
  }

  @Post("campaigns/:id/send")
  @Auth("ADMIN", "STAFF")
  async sendCampaign(@Body("id") _id: string, @Body() body: { id: string; audienceSize?: number }) {
    return prisma.campaign.update({
      where: { id: body.id },
      data: { status: "SENT", sentAt: new Date(), audienceSize: body.audienceSize ?? 0 },
    });
  }

  @Get("campaigns")
  @Auth("ADMIN", "STAFF")
  campaigns() {
    return prisma.campaign.findMany();
  }
}
