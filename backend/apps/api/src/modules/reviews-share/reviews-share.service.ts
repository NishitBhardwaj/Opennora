import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";
import { RealtimeService } from "../realtime/realtime.service";

@Injectable()
export class ReviewsShareService {
  constructor(
    private readonly notifications: NotificationsService,
    private readonly realtime: RealtimeService,
  ) {}

  async share(
    user: JwtUser,
    data: { productRefId: string; reviewId?: string; rating: number; text?: string; createPost?: boolean },
  ) {
    const productRef = await prisma.productReference.findUnique({ where: { id: data.productRefId } });
    if (!productRef) throw new NotFoundException("Product reference not found");

    let postId: string | undefined;
    if (data.createPost) {
      const post = await prisma.post.create({
        data: {
          userId: user.sub,
          content: `Shared a review: ${data.text ?? ""}`.trim(),
          productRef: productRef.productId,
        },
      });
      postId = post.id;
    }

    const share = await prisma.reviewShare.create({
      data: {
        userId: user.sub,
        productRefId: data.productRefId,
        reviewId: data.reviewId,
        rating: data.rating,
        text: data.text,
        postId,
      },
      include: { productRef: true },
    });

    // Notify the seller that their product was reviewed/shared.
    await this.notifications.notify({
      userId: productRef.sellerId,
      actorId: user.sub,
      type: "PRODUCT_REVIEW",
      title: "Your product was reviewed",
      body: `Rating: ${data.rating}/5`,
      actionUrl: `/product/${productRef.productId}`,
    });
    this.realtime.toUser(productRef.sellerId, "business:review", { productRefId: productRef.id, rating: data.rating });

    return share;
  }

  async listForProduct(productRefId: string) {
    return prisma.reviewShare.findMany({
      where: { productRefId },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: "desc" },
    });
  }
}
