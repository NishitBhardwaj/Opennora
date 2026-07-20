import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import {
  CreateReviewDto,
  SellerReplyDto,
  ReportReviewDto,
} from "./dto/review.dto";

@Controller("reviews")
export class ReviewsController {
  @Get("product/:productId")
  list(@Param("productId") productId: string) {
    return prisma.review.findMany({
      where: { productId, status: "APPROVED" },
      include: { sellerReply: true },
      orderBy: { createdAt: "desc" },
    });
  }

  @Post("product/:productId")
  @Auth("CUSTOMER")
  async create(
    @CurrentUser() user: JwtUser,
    @Param("productId") productId: string,
    @Body() dto: CreateReviewDto,
  ) {
    const customer = await prisma.customer.findUnique({
      where: { userId: user.sub },
    });
    if (!customer) return { error: "Customer profile not found" };
    return prisma.review.create({
      data: {
        productId,
        customerId: customer.id,
        rating: dto.rating,
        title: dto.title,
        comment: dto.comment,
        media: (dto.media ?? []) as object,
        status: "APPROVED",
      },
    });
  }

  @Post(":id/vote")
  @Auth("CUSTOMER")
  async vote(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    const customer = await prisma.customer.findUnique({
      where: { userId: user.sub },
    });
    if (!customer) return { error: "Customer profile not found" };
    await prisma.reviewVote.upsert({
      where: { reviewId_customerId: { reviewId: id, customerId: customer.id } },
      create: { reviewId: id, customerId: customer.id, helpful: true },
      update: { helpful: true },
    });
    const count = await prisma.reviewVote.count({ where: { reviewId: id } });
    await prisma.review.update({
      where: { id },
      data: { helpfulVotes: count },
    });
    return { helpfulVotes: count };
  }

  @Post(":id/reply")
  @Auth("SELLER")
  async reply(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: SellerReplyDto) {
    const seller = await prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller) return { error: "Seller profile not found" };
    return prisma.sellerReviewReply.upsert({
      where: { reviewId: id },
      create: { reviewId: id, sellerId: seller.id, body: dto.body },
      update: { body: dto.body },
    });
  }

  @Post(":id/report")
  @Auth("CUSTOMER")
  async report(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: ReportReviewDto) {
    const customer = await prisma.customer.findUnique({
      where: { userId: user.sub },
    });
    if (!customer) return { error: "Customer profile not found" };
    await prisma.review.update({ where: { id }, data: { status: "REPORTED" } });
    return prisma.reviewReport.create({
      data: { reviewId: id, reporterId: customer.id, reason: dto.reason },
    });
  }
}
