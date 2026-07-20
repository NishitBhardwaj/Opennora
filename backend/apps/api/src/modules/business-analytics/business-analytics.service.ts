import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class BusinessAnalyticsService {
  async record(
    user: JwtUser,
    metrics: { followers?: number; productViews?: number; productClicks?: number; storeVisits?: number; sales?: number; engagement?: number },
  ) {
    const profile = await prisma.businessProfile.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub },
      update: {},
    });
    return prisma.businessAnalytics.create({
      data: {
        businessProfileId: profile.id,
        metrics: {
          followers: metrics.followers ?? 0,
          productViews: metrics.productViews ?? 0,
          productClicks: metrics.productClicks ?? 0,
          storeVisits: metrics.storeVisits ?? 0,
          sales: metrics.sales ?? 0,
          engagement: metrics.engagement ?? 0,
        },
      },
    });
  }

  async summary(user: JwtUser) {
    const profile = await prisma.businessProfile.findUnique({ where: { userId: user.sub } });
    if (!profile) return { totals: {}, recent: [] };
    const rows = await prisma.businessAnalytics.findMany({
      where: { businessProfileId: profile.id },
      orderBy: { date: "desc" },
      take: 30,
    });
    const totals = rows.reduce(
      (acc, r) => {
        const m = r.metrics as Record<string, number>;
        for (const k of Object.keys(m)) acc[k] = (acc[k] ?? 0) + m[k];
        return acc;
      },
      {} as Record<string, number>,
    );
    return { totals, recent: rows };
  }
}
