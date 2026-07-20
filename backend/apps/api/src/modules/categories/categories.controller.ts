import { Body, Controller, Get, Post } from "@nestjs/common";
import { IsOptional, IsString } from "class-validator";
import { prisma } from "@openora/database";
import { slugify } from "@openora/common";

class CreateCategoryDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

@Controller("categories")
export class CategoriesController {
  @Get()
  list() {
    return prisma.category.findMany({
      where: { parentId: null },
      include: { children: true },
    });
  }

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return prisma.category.create({
      data: {
        name: dto.name,
        slug: slugify(dto.name),
        parentId: dto.parentId,
        imageUrl: dto.imageUrl,
      },
    });
  }
}
