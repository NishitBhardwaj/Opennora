"use client";

import { Card, CardContent } from "@openora/ui";
import type { AnalyticsSummary } from "@/types";

const metricLabels: Record<string, string> = {
  followers: "Followers",
  productViews: "Product Views",
  productClicks: "Product Clicks",
  storeVisits: "Store Visits",
  sales: "Sales",
  engagement: "Engagement",
};

export function AnalyticsSummaryCard({ summary }: { summary: AnalyticsSummary }) {
  const entries = Object.entries(summary.totals ?? {});
  return (
    <Card>
      <CardContent className="py-4">
        <h3 className="mb-3 font-semibold">Business Analytics</h3>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No analytics recorded yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {entries.map(([k, v]) => (
              <div key={k} className="rounded-lg bg-muted p-3">
                <p className="text-xs text-muted-foreground">{metricLabels[k] ?? k}</p>
                <p className="text-lg font-bold">{v}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
