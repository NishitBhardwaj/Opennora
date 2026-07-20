import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class CollectionsService {
  async list(user: JwtUser, opts: { cursor?: string; take?: number } = {}) {
    const take = Math.min(opts.take ?? 20, 50);
    const rows = await prisma.collection.findMany({
      where: { businessProfile: { userId: user.sub } },
      include: { products: { include: { productRef: true } }, storeRef: true },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    });
    let nextCursor: string | null = null;
    if (rows.length > take) { nextCursor = rows[take].id; rows.splice(take); }
    return { items: rows, nextCursor };
  }

  async create(
    user: JwtUser,
    data: { name: string; description?: string; coverColor?: string; storeRefId?: string; isPublic?: boolean },
  ) {
    const profile = await prisma.businessProfile.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub },
      update: {},
    });
    return prisma.collection.create({
      data: {
        businessProfileId: profile.id,
        name: data.name,
        description: data.description,
        coverColor: data.coverColor,
        storeRefId: data.storeRefId,
        isPublic: data.isPublic ?? true,
      },
      include: { products: { include: { productRef: true } } },
    });
  }

  async addProduct(user: JwtUser, collectionId: string, productRefId: string) {
    await this.assertOwner(user, collectionId);
    return prisma.collectionProduct.upsert({
      where: { collectionId_productRefId: { collectionId, productRefId } },
      create: { collectionId, productRefId },
      update: {},
    });
  }

  async removeProduct(user: JwtUser, collectionId: string, productRefId: string) {
    await this.assertOwner(user, collectionId);
    await prisma.collectionProduct.deleteMany({ where: { collectionId, productRefId } });
    return { ok: true };
  }

  async remove(user: JwtUser, collectionId: string) {
    await this.assertOwner(user, collectionId);
    await prisma.collection.delete({ where: { id: collectionId } });
    return { ok: true };
  }

  private async assertOwner(user: JwtUser, collectionId: string) {
    const profile = await prisma.businessProfile.findUnique({ where: { userId: user.sub } });
    const col = await prisma.collection.findUnique({ where: { id: collectionId } });
    if (!col || !profile || col.businessProfileId !== profile.id) {
      throw new ForbiddenException("Not allowed");
    }
  }
}
