import { Body, Controller, HttpCode, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { getAiProvider } from "@openora/ai";
import {
  IsArray,
  IsOptional,
  IsString,
} from "class-validator";

class GenerateDescriptionDto {
  @IsString() name: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() brand?: string;
  @IsOptional() @IsArray() features?: string[];
  @IsOptional() @IsString() tone?: "professional" | "casual" | "luxury" | "playful";
  @IsOptional() @IsString() language?: string;
}

class EnhanceImageDto {
  @IsString() imageUrl: string;
  @IsOptional() @IsArray() enhancements?: string[];
}

class AssistantDto {
  @IsArray() messages: { role: string; content: string }[];
  @IsOptional() @IsString() catalogSnippet?: string;
}

class FraudDto {
  @IsString() orderId: string;
  signals?: Record<string, unknown>;
}

class RecommendDto {
  @IsOptional() @IsArray() viewedIds?: string[];
  @IsOptional() @IsArray() purchasedIds?: string[];
  @IsOptional() @IsString() category?: string;
}

@Controller("ai")
export class AiController {
  private ai = getAiProvider();

  @Post("describe")
  @Auth()
  async describe(@CurrentUser() user: JwtUser, @Body() dto: GenerateDescriptionDto) {
    const result = await this.ai.generateProductDescription(dto);
    await prisma.aiLog.create({
      data: {
        tenantType: user.role,
        tenantId: user.sub,
        feature: "product-description",
        provider: this.ai.name,
        input: dto as object,
        output: result as object,
      },
    });
    return result;
  }

  @Post("enhance-image")
  @Auth("SELLER", "ADMIN")
  async enhance(@Body() dto: EnhanceImageDto) {
    const result = await this.ai.enhanceImage({
      imageUrl: dto.imageUrl,
      enhancements: (dto.enhancements as any) ?? ["upscale"],
    });
    return result;
  }

  @Post("assistant")
  @Auth()
  async assistant(@CurrentUser() user: JwtUser, @Body() dto: AssistantDto) {
    const reply = await this.ai.shoppingAssistant(
      dto.messages as any,
      { catalogSnippet: dto.catalogSnippet },
    );
    await prisma.aiLog.create({
      data: {
        tenantType: user.role,
        tenantId: user.sub,
        feature: "assistant",
        provider: this.ai.name,
        input: dto as object,
        output: { reply },
      },
    });
    return { reply };
  }

  @Post("fraud-check")
  @Auth("ADMIN", "STAFF")
  async fraud(@Body() dto: FraudDto) {
    const signal = await this.ai.scoreFraud(dto.signals ?? {});
    await prisma.fraudCheck.upsert({
      where: { orderId: dto.orderId },
      create: {
        orderId: dto.orderId,
        score: signal.score,
        reasons: signal.reasons as object,
        action: signal.action,
      },
      update: {
        score: signal.score,
        reasons: signal.reasons as object,
        action: signal.action,
      },
    });
    return signal;
  }

  @Post("recommend")
  @Auth()
  async recommend(@CurrentUser() user: JwtUser, @Body() dto: RecommendDto) {
    const ids = await this.ai.recommend(user.sub, {
      viewedIds: dto.viewedIds ?? [],
      purchasedIds: dto.purchasedIds ?? [],
      category: dto.category,
    });
    const existing = await prisma.recommendation.findFirst({
      where: { userId: user.sub },
    });
    if (existing) {
      await prisma.recommendation.update({
        where: { id: existing.id },
        data: { productIds: ids as object, updatedAt: new Date() },
      });
    } else {
      await prisma.recommendation.create({
        data: { userId: user.sub, source: "personalized", productIds: ids as object },
      });
    }
    return { productIds: ids };
  }
}
