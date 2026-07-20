import { randomBytes, createHash } from "crypto";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsArray, IsOptional, IsString } from "class-validator";

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function genKey(): string {
  return `opk_${randomBytes(24).toString("hex")}`;
}

class ApiKeyDto {
  @IsString() name: string;
  @IsOptional() @IsArray() scopes?: string[];
}

class PluginDto {
  @IsString() slug: string;
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() manifest?: Record<string, unknown>;
}

class AnalyticsDto {
  @IsString() metric: string;
  @IsOptional() dimensions?: Record<string, unknown>;
  value: number;
}

class VendorTokenDto {
  @IsString() name: string;
  @IsOptional() @IsArray() scopes?: string[];
}

@Controller("platform")
export class PlatformController {
  // ---- Developer API keys ----
  @Post("api-keys")
  @Auth()
  async createKey(@CurrentUser() user: JwtUser, @Body() dto: ApiKeyDto) {
    const key = genKey();
    const created = await prisma.developerApiKey.create({
      data: {
        ownerId: user.sub,
        name: dto.name,
        keyHash: hashKey(key),
        scopes: (dto.scopes ?? ["read"]) as object,
      },
    });
    // Return the plaintext key once (never stored).
    return { id: created.id, key, name: created.name, scopes: created.scopes };
  }

  @Get("api-keys")
  @Auth()
  listKeys(@CurrentUser() user: JwtUser) {
    return prisma.developerApiKey.findMany({
      where: { ownerId: user.sub, active: true },
      select: { id: true, name: true, scopes: true, createdAt: true, lastUsedAt: true },
    });
  }

  // ---- Plugin marketplace ----
  @Post("plugins")
  @Auth()
  createPlugin(@CurrentUser() user: JwtUser, @Body() dto: PluginDto) {
    return prisma.plugin.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        description: dto.description,
        authorId: user.sub,
        category: dto.category ?? "utility",
        manifest: (dto.manifest ?? {}) as object,
      },
    });
  }

  @Get("plugins")
  plugins() {
    return prisma.plugin.findMany({ where: { status: { not: "SUSPENDED" } } });
  }

  @Post("plugins/:id/install")
  @Auth()
  installPlugin(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return prisma.pluginInstall.create({
      data: { pluginId: id, ownerId: user.sub, ownerType: user.role },
    });
  }

  // ---- Analytics platform ----
  @Post("analytics/metrics")
  @Auth("ADMIN", "STAFF", "SELLER")
  recordMetric(@Body() dto: AnalyticsDto) {
    return prisma.analyticsMetric.create({
      data: {
        metric: dto.metric,
        dimensions: (dto.dimensions ?? {}) as object,
        value: dto.value,
        date: new Date(),
      },
    });
  }

  @Get("analytics/metrics/:metric")
  metric(@Param("metric") metric: string) {
    return prisma.analyticsMetric.findMany({
      where: { metric },
      orderBy: { date: "desc" },
      take: 100,
    });
  }

  // ---- Vendor APIs (seller-scoped tokens) ----
  @Post("vendor-tokens")
  @Auth("SELLER", "ADMIN")
  async createVendorToken(@CurrentUser() user: JwtUser, @Body() dto: VendorTokenDto) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return { error: "Seller profile not found" };
    const token = `vt_${randomBytes(20).toString("hex")}`;
    await prisma.vendorApiToken.create({
      data: {
        sellerId: seller.id,
        name: dto.name,
        tokenHash: hashKey(token),
        scopes: (dto.scopes ?? ["products:read"]) as object,
      },
    });
    return { name: dto.name, token };
  }

  @Get("vendor-tokens")
  @Auth("SELLER", "ADMIN")
  async vendorTokens(@CurrentUser() user: JwtUser) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return [];
    return prisma.vendorApiToken.findMany({
      where: { sellerId: seller.id, active: true },
      select: { id: true, name: true, scopes: true, createdAt: true },
    });
  }
}
