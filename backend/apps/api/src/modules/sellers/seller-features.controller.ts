import { Body, Controller, Get, Post, Put, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsArray, IsOptional, IsString } from "class-validator";

class StoreCustomizationDto {
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsArray() bannerSlider?: string[];
  @IsOptional() @IsString() about?: string;
  @IsOptional() @IsString() seoTitle?: string;
  @IsOptional() @IsString() seoDescription?: string;
  @IsOptional() @IsString() seoKeywords?: string;
  @IsOptional() @IsString() customDomain?: string;
  @IsOptional() policies?: Record<string, string>;
}

class VerificationDto {
  @IsOptional() @IsString() identityDocUrl?: string;
  @IsOptional() @IsString() businessDocUrl?: string;
  @IsOptional() @IsString() taxNumber?: string;
  @IsOptional() @IsString() bankAccount?: string;
}

@Controller("seller")
export class SellerFeaturesController {
  @Get("store")
  @Auth("SELLER")
  async getStore(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.storeCustomization.upsert({
      where: { sellerId: seller.id },
      create: { sellerId: seller.id },
      update: {},
    });
  }

  @Put("store")
  @Auth("SELLER")
  async updateStore(@CurrentUser() user: JwtUser, @Body() dto: StoreCustomizationDto) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.storeCustomization.upsert({
      where: { sellerId: seller.id },
      create: { sellerId: seller.id, ...(dto as any) },
      update: { ...(dto as any) },
    });
  }

  @Get("verification")
  @Auth("SELLER")
  async getVerification(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.sellerVerification.upsert({
      where: { sellerId: seller.id },
      create: { sellerId: seller.id },
      update: {},
    });
  }

  @Post("verification")
  @Auth("SELLER")
  async submitVerification(@CurrentUser() user: JwtUser, @Body() dto: VerificationDto) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.sellerVerification.upsert({
      where: { sellerId: seller.id },
      create: {
        sellerId: seller.id,
        identityStatus: "PENDING",
        businessStatus: "PENDING",
        ...(dto as any),
      },
      update: { identityStatus: "PENDING", businessStatus: "PENDING", ...(dto as any) },
    });
  }
}
