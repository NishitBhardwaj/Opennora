import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";
import { NotificationsService } from "../notifications/notifications.service";

@Injectable()
export class StoresService {
  constructor(private readonly notifications: NotificationsService) {}

  /** Sync a Marketplace Seller into a Social-side StoreReference snapshot. */
  async upsertStoreRef(sellerId: string) {
    const seller = await prisma.seller.findUnique({ where: { id: sellerId } });
    if (!seller) throw new NotFoundException("Seller not found");
    return prisma.storeReference.upsert({
      where: { sellerId },
      create: {
        sellerId,
        storeName: seller.storeName,
        slug: seller.slug,
        logoUrl: seller.logoUrl,
        bannerUrl: seller.bannerUrl,
        about: seller.about,
      },
      update: {
        storeName: seller.storeName,
        slug: seller.slug,
        logoUrl: seller.logoUrl,
        bannerUrl: seller.bannerUrl,
        about: seller.about,
      },
    });
  }

  async getBySlug(slug: string) {
    const store = await prisma.storeReference.findFirst({
      where: { slug },
      include: { followers: { include: { user: { include: { profile: true } } } } },
    });
    if (!store) throw new NotFoundException("Store not found");
    return store;
  }

  async getBySeller(sellerId: string) {
    return this.upsertStoreRef(sellerId);
  }

  async follow(user: JwtUser, sellerId: string) {
    const store = await this.upsertStoreRef(sellerId);
    await prisma.storeFollower.upsert({
      where: { userId_sellerId: { userId: user.sub, sellerId } },
      create: { userId: user.sub, sellerId, storeRefId: sellerId },
      update: {},
    });
    await prisma.storeReference.update({
      where: { id: store.id },
      data: { followerCount: { increment: 1 } },
    });
    await this.notifications.notify({
      userId: store.sellerId,
      actorId: user.sub,
      type: "STORE_FOLLOW",
      title: "New store follower",
      actionUrl: `/store/${store.slug}`,
    });
    return { following: true };
  }

  async unfollow(user: JwtUser, sellerId: string) {
    const store = await prisma.storeReference.findUnique({ where: { sellerId } });
    await prisma.storeFollower.deleteMany({ where: { userId: user.sub, sellerId } });
    if (store) {
      await prisma.storeReference.update({
        where: { id: store.id },
        data: { followerCount: { decrement: 1 } },
      });
    }
    return { following: false };
  }

  async status(user: JwtUser, sellerId: string) {
    const f = await prisma.storeFollower.findUnique({
      where: { userId_sellerId: { userId: user.sub, sellerId } },
    });
    return { following: Boolean(f) };
  }

  async followers(sellerId: string) {
    const rows = await prisma.storeFollower.findMany({
      where: { sellerId },
      include: { user: { include: { profile: true } } },
    });
    return rows.map((r) => r.user.profile);
  }
}
