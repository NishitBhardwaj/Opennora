import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { LOCALES, CURRENCIES, TAX_RULES } from "@openora/i18n";
import { IsOptional, IsString } from "class-validator";

class LocalePrefDto {
  @IsOptional() @IsString() locale?: string;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() country?: string;
}

class TranslationDto {
  @IsString() entityType: string;
  @IsString() entityId: string;
  @IsString() locale: string;
  @IsString() field: string;
  @IsString() value: string;
}

@Controller("i18n")
export class I18nController {
  @Get("locales")
  locales() {
    return LOCALES;
  }

  @Get("currencies")
  currencies() {
    return Object.values(CURRENCIES);
  }

  @Get("taxes")
  taxes() {
    return TAX_RULES;
  }

  @Get("prefs")
  @Auth()
  prefs(@CurrentUser() user: JwtUser) {
    return prisma.userLocalePref.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub },
      update: {},
    });
  }

  @Post("prefs")
  @Auth()
  updatePrefs(@CurrentUser() user: JwtUser, @Body() dto: LocalePrefDto) {
    return prisma.userLocalePref.upsert({
      where: { userId: user.sub },
      create: {
        userId: user.sub,
        locale: dto.locale ?? "en",
        currency: dto.currency ?? "USD",
        country: dto.country ?? "US",
      },
      update: {
        locale: dto.locale ?? "en",
        currency: dto.currency ?? "USD",
        country: dto.country ?? "US",
      },
    });
  }

  @Get("translations/:entityType/:entityId")
  translations(
    @Param("entityType") entityType: string,
    @Param("entityId") entityId: string,
    @Body("locale") locale?: string,
  ) {
    return prisma.translation.findMany({
      where: { entityType, entityId, locale: locale ?? undefined },
    });
  }

  @Post("translations")
  @Auth("ADMIN", "SELLER", "STAFF")
  upsert(@Body() dto: TranslationDto) {
    return prisma.translation.upsert({
      where: {
        entityType_entityId_locale_field: {
          entityType: dto.entityType,
          entityId: dto.entityId,
          locale: dto.locale,
          field: dto.field,
        },
      },
      create: dto as any,
      update: { value: dto.value },
    });
  }
}
