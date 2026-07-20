"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, Avatar, Skeleton, Tabs } from "@openora/ui";
import { StoreCard } from "@/components/business/store-card";
import { ProductPreview } from "@/components/business/product";
import { storesApi } from "@/lib/social";
import type { StoreReference, ProductReference, Profile } from "@/types";

export default function StorePage() {
  const params = useParams<{ slug: string }>();
  const [store, setStore] = useState<StoreReference | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");
  const [followers, setFollowers] = useState<Profile[]>([]);
  const [products, setProducts] = useState<ProductReference[]>([]);

  useEffect(() => {
    storesApi
      .bySlug(params.slug)
      .then(setStore)
      .catch(() => setStore(null))
      .finally(() => setLoading(false));
  }, [params.slug]);

  useEffect(() => {
    if (!store) return;
    if (tab === "followers") {
      storesApi.followers(store.sellerId).then(setFollowers).catch(() => {});
    }
  }, [store, tab]);

  if (loading) return <Skeleton className="mx-auto h-40 w-full max-w-3xl rounded-xl" />;
  if (!store) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">Store not found.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div
          className="h-40 bg-gradient-to-r from-secondary/40 via-primary/30 to-accent/30"
          style={store.bannerUrl ? { backgroundImage: `url(${store.bannerUrl})`, backgroundSize: "cover" } : undefined}
        />
        <div className="px-6 pb-6">
          <div className="-mt-12 mb-3">
            <Avatar src={store.logoUrl ?? undefined} alt={store.storeName} fallback={store.storeName} size="xl" className="ring-4 ring-card" />
          </div>
          <h1 className="text-xl font-bold">{store.storeName}</h1>
          <p className="text-sm text-muted-foreground">{store.followerCount} followers</p>
          {store.about && <p className="mt-2 text-sm">{store.about}</p>}
        </div>
      </div>

      <Tabs
        items={[
          { key: "about", label: "About" },
          { key: "followers", label: "Followers" },
          { key: "products", label: "Products" },
        ]}
        value={tab}
        onValueChange={setTab}
      />

      {tab === "followers" && (
        <ul className="space-y-2">
          {followers.map((f) => (
            <li key={f.id} className="rounded-lg border border-border p-3 text-sm">
              {f.displayName} <span className="text-muted-foreground">@{f.username}</span>
            </li>
          ))}
          {followers.length === 0 && <p className="text-sm text-muted-foreground">No followers yet.</p>}
        </ul>
      )}

      {tab === "products" && (
        <div className="space-y-2">
          {products.map((p) => (
            <ProductPreview key={p.id} product={p} />
          ))}
          {products.length === 0 && <p className="text-sm text-muted-foreground">No tagged products yet.</p>}
        </div>
      )}
    </div>
  );
}
