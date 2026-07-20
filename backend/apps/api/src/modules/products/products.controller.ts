import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { slugify } from "@openora/common";
import { CreateProductDto, UpdateProductDto } from "./dto/product.dto";

@Controller("products")
export class ProductsController {
  @Get()
  list(
    @Query("sellerId") sellerId?: string,
    @Query("categoryId") categoryId?: string,
    @Query("status") status?: string,
    @Query("search") search?: string,
  ) {
    return prisma.product.findMany({
      where: {
        sellerId: sellerId || undefined,
        categoryId: categoryId || undefined,
        status: (status as never) || undefined,
        name: search ? { contains: search, mode: "insensitive" } : undefined,
      },
      include: {
        seller: { select: { storeName: true, slug: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        variants: true,
        inventory: { include: { warehouse: true } },
        category: true,
        brand: true,
        seller: { select: { storeName: true, slug: true, logoUrl: true } },
      },
    });
  }

  @Post()
  @Auth("SELLER")
  async create(
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateProductDto,
  ) {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.sub },
    });
    if (!seller) {
      return { error: "Seller profile not found" };
    }
    const product = await prisma.product.create({
      data: {
        sellerId: seller.id,
        name: dto.name,
        slug: slugify(`${dto.name}-${Date.now().toString(36)}`),
        description: dto.description,
        basePrice: dto.basePrice,
        compareAtPrice: dto.compareAtPrice,
        categoryId: dto.categoryId,
        brandId: dto.brandId,
        sku: dto.sku,
        barcode: dto.barcode,
        weight: dto.weight,
        dimensions: dto.dimensions,
        images: (dto.images ?? []) as object,
        videoUrl: dto.videoUrl,
        status: "PENDING",
      },
    });

    if (dto.initialStock && dto.initialStock > 0) {
      await prisma.inventory.create({
        data: {
          productId: product.id,
          quantity: dto.initialStock,
        },
      });
    }
    return product;
  }

  @Patch(":id")
  @Auth("SELLER")
  update(@Param("id") id: string, @Body() dto: UpdateProductDto) {
    return prisma.product.update({ where: { id }, data: dto });
  }
}
