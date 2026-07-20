"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, Button } from "@openora/ui";
import { creatorApi } from "@/lib/social";
import type { CreatorAnalyticsSummary } from "@/types";

export default function CreatorPage() {
  const [data, setData] = useState<CreatorAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    creatorApi.summary().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="mx-auto max-w-3xl"><Card><CardContent className="py-8 text-center">Loading analytics...</CardContent></Card></div>;

  const totals = data?.totals ?? {};
  const cards: [string, number][] = [
    ["Followers", totals.followers ?? 0],
    ["Reach", totals.reach ?? 0],
    ["Impressions", totals.impressions ?? 0],
    ["Engagement", totals.engagement ?? 0],
    ["Watch time", totals.watchTime ?? 0],
    ["Profile visits", totals.profileVisits ?? 0],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Creator Studio</h1>
        <Button size="sm" onClick={() => creatorApi.record({ reach: 100, impressions: 250, engagement: 12 }).then(() => creatorApi.summary()).then(setData)}>
          Record sample metrics
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-xl font-bold">{value.toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Latest snapshot</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs text-muted-foreground">{JSON.stringify(data?.latest ?? {}, null, 2)}</pre>
        </CardContent>
      </Card>
    </div>
  );
}
