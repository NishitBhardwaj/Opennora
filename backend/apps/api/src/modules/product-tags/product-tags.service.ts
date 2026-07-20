import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class ProductTagsService {
  /** Create or refresh a Social-side product reference snapshot from Marketplace. */
  async upsertProductRef(data: {
    productId: string;
    name: string;
    slug?: string;
    price: number;
    currency?: string;
    imageUrl?: string;
    sellerId: string;
    sellerName?: string;
    rating?: number;
    reviewCount?: number;
  }) {
    return prisma.productReference.upsert({
      where: { productId: data.productId },
      create: {
        productId: data.productId,
        name: data.name,
        slug: data.slug,
        price: data.price,
        currency: data.currency ?? "USD",
        imageUrl: data.imageUrl,
        sellerId: data.sellerId,
        sellerName: data.sellerName,
        rating: data.rating ?? 0,
        reviewCount: data.reviewCount ?? 0,
      },
      update: {
        name: data.name,
        slug: data.slug,
        price: data.price,
        currency: data.currency ?? "USD",
        imageUrl: data.imageUrl,
        sellerId: data.sellerId,
        sellerName: data.sellerName,
        rating: data.rating ?? 0,
        reviewCount: data.reviewCount ?? 0,
      },
    });
  }

  async preview(productId: string) {
    const ref = await prisma.productReference.findUnique({ where: { productId } });
    if (!ref) throw new NotFoundException("Product reference not found");
    return ref;
  }

  async tag(data: {
    productRefId: string;
    postId?: string;
    reelId?: string;
    storyId?: string;
    posX?: number;
    posY?: number;
  }) {
    if (!data.postId && !data.reelId && !data.storyId) {
      throw new NotFoundException("A post, reel, or story id is required");
    }
    return prisma.productTag.create({ data });
  }

  async listForContent(kind: "post" | "reel" | "story", id: string) {
    const where =
      kind === "post"
        ? { postId: id }
        : kind === "reel"
          ? { reelId: id }
          : { storyId: id };
    return prisma.productTag.findMany({
      where,
      include: { productRef: true },
    });
  }

  async remove(id: string) {
    await prisma.productTag.delete({ where: { id } });
    return { ok: true };
  }
}
