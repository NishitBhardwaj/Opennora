"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, Button, Tabs, Skeleton } from "@openora/ui";
import { BusinessCard, SellerBadge } from "@/components/business/business-card";
import { CollectionGrid } from "@/components/business/collection-grid";
import { AnalyticsSummaryCard } from "@/components/business/analytics-summary";
import { businessApi, collectionsApi, businessAnalyticsApi } from "@/lib/social";
import type { BusinessProfile, Collection, AnalyticsSummary } from "@/types";
import { useAuthStore } from "@/store/auth";

export default function BusinessProfilePage() {
  const params = useParams<{ username: string }>();
  const { profile: self } = useAuthStore();
  const isSelf = !params.username || self?.username === params.username;
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    const loader = isSelf ? businessApi.me() : businessApi.profile(params.username);
    loader
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
    if (isSelf) {
      collectionsApi.list().then((r) => setCollections(r.items)).catch(() => {});
      businessAnalyticsApi.summary().then(setAnalytics).catch(() => {});
    }
  }, [isSelf, params.username]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">No business profile found.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Business Profile</h1>
          <SellerBadge type={profile.accountType} verified={profile.verifiedStatus} />
        </div>
        {isSelf && (
          <Button variant="outline" size="sm" onClick={() => businessApi.requestVerification?.()}>
            {profile.verifiedStatus === "VERIFIED" ? "Verified" : "Get verified"}
          </Button>
        )}
      </div>

      <BusinessCard profile={profile} />

      {isSelf && (
        <Tabs
          items={[
            { key: "about", label: "About" },
            { key: "collections", label: "Collections" },
            { key: "analytics", label: "Analytics" },
          ]}
          value={tab}
          onValueChange={setTab}
        />
      )}

      {isSelf && tab === "collections" && <CollectionGrid collections={collections} />}
      {isSelf && tab === "analytics" && analytics && <AnalyticsSummaryCard summary={analytics} />}
    </div>
  );
}
