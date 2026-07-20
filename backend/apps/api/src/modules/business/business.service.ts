import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class BusinessService {
  async ensureProfile(user: JwtUser) {
    return prisma.businessProfile.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub, accountType: user.role === "SELLER" ? "BUSINESS" : "PERSONAL" },
      update: {},
      include: { pages: true, companyPages: true, seller: { include: { storeRef: true } } },
    });
  }

  async getProfile(username?: string) {
    if (username) {
      const profile = await prisma.profile.findUnique({ where: { username } });
      if (!profile) throw new NotFoundException("User not found");
      return prisma.businessProfile.findUnique({
        where: { userId: profile.userId },
        include: { pages: true, companyPages: true, seller: { include: { storeRef: true } } },
      });
    }
    return null;
  }

  async getProfileBySeller(sellerId: string) {
    return prisma.businessProfile.findFirst({
      where: { sellerId },
      include: { pages: true, companyPages: true, seller: { include: { storeRef: true } } },
    });
  }

  async updateProfile(
    user: JwtUser,
    data: { accountType?: string; bio?: string; website?: string; verifiedStatus?: string },
  ) {
    await this.ensureProfile(user);
    return prisma.businessProfile.update({
      where: { userId: user.sub },
      data: {
        accountType: data.accountType,
        bio: data.bio,
        website: data.website,
        ...(data.verifiedStatus ? { verifiedStatus: data.verifiedStatus } : {}),
      },
      include: { pages: true, companyPages: true },
    });
  }

  async requestVerification(user: JwtUser, notes?: string) {
    await this.ensureProfile(user);
    return prisma.businessProfile.update({
      where: { userId: user.sub },
      data: { verifiedStatus: "PENDING" },
    });
  }

  // Business Pages
  async createPage(
    user: JwtUser,
    data: {
      name: string;
      about?: string;
      website?: string;
      contactEmail?: string;
      contactPhone?: string;
      businessHours?: unknown;
      location?: string;
      logoMediaId?: string;
      coverMediaId?: string;
    },
  ) {
    const profile = await this.ensureProfile(user);
    return prisma.businessPage.create({
      data: {
        businessProfileId: profile.id,
        name: data.name,
        about: data.about,
        website: data.website,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        businessHours: data.businessHours as object,
        location: data.location,
        logoMediaId: data.logoMediaId,
        coverMediaId: data.coverMediaId,
      },
    });
  }

  async updatePage(user: JwtUser, id: string, data: Record<string, unknown>) {
    await this.assertPageOwner(user, id);
    return prisma.businessPage.update({ where: { id }, data });
  }

  async deletePage(user: JwtUser, id: string) {
    await this.assertPageOwner(user, id);
    await prisma.businessPage.delete({ where: { id } });
    return { ok: true };
  }

  private async assertPageOwner(user: JwtUser, pageId: string) {
    const profile = await this.ensureProfile(user);
    const page = await prisma.businessPage.findUnique({ where: { id: pageId } });
    if (!page || page.businessProfileId !== profile.id) throw new ForbiddenException("Not allowed");
  }

  // Company Pages
  async createCompanyPage(
    user: JwtUser,
    data: {
      name: string;
      about?: string;
      website?: string;
      industry?: string;
      employeesCount?: number;
      location?: string;
      logoMediaId?: string;
      coverMediaId?: string;
    },
  ) {
    const profile = await this.ensureProfile(user);
    return prisma.companyPage.create({
      data: {
        businessProfileId: profile.id,
        name: data.name,
        about: data.about,
        website: data.website,
        industry: data.industry,
        employeesCount: data.employeesCount,
        location: data.location,
        logoMediaId: data.logoMediaId,
        coverMediaId: data.coverMediaId,
      },
    });
  }

  async listPages(user: JwtUser) {
    const profile = await this.ensureProfile(user);
    return {
      profile,
      pages: await prisma.businessPage.findMany({ where: { businessProfileId: profile.id } }),
      companyPages: await prisma.companyPage.findMany({ where: { businessProfileId: profile.id } }),
    };
  }
}
