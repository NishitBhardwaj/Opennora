import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class CreatorService {
  async recordMetrics(user: JwtUser, metrics: any) {
    return prisma.creatorAnalytics.create({
      data: { userId: user.sub, metrics: metrics ?? {} },
    });
  }

  async summary(user: JwtUser) {
    const rows = await prisma.creatorAnalytics.findMany({
      where: { userId: user.sub },
      orderBy: { date: "desc" },
      take: 30,
    });
    const latest = rows[0]?.metrics ?? {};
    const totals = rows.reduce(
      (acc: any, r: any) => {
        const m = r.metrics ?? {};
        acc.reach += m.reach ?? 0;
        acc.impressions += m.impressions ?? 0;
        acc.engagement += m.engagement ?? 0;
        acc.watchTime += m.watchTime ?? 0;
        acc.storyViews += m.storyViews ?? 0;
        acc.reelViews += m.reelViews ?? 0;
        acc.profileVisits += m.profileVisits ?? 0;
        acc.linkClicks += m.linkClicks ?? 0;
        return acc;
      },
      { reach: 0, impressions: 0, engagement: 0, watchTime: 0, storyViews: 0, reelViews: 0, profileVisits: 0, linkClicks: 0 },
    );
    return { latest, totals, series: rows.reverse() };
  }
}
