"use client";

import { useState } from "react";
import { Card, CardContent, Avatar, Button, VerifiedIcon } from "@openora/ui";
import { StoreIcon, UsersIcon } from "@openora/ui";
import { storesApi } from "@/lib/social";
import type { StoreReference } from "@/types";

export function FollowStoreButton({ sellerId, initialFollowing }: { sellerId: string; initialFollowing?: boolean }) {
  const [following, setFollowing] = useState(initialFollowing ?? false);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      if (following) {
        await storesApi.unfollow(sellerId);
        setFollowing(false);
      } else {
        await storesApi.follow(sellerId);
        setFollowing(true);
      }
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant={following ? "outline" : "default"} size="sm" onClick={toggle} disabled={busy}>
      {following ? "Following" : "Follow store"}
    </Button>
  );
}

export function StoreCard({ store }: { store: StoreReference }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="h-20 bg-gradient-to-r from-secondary/40 to-primary/30" />
        <div className="px-4 pb-4">
          <div className="-mt-8 mb-2">
            <Avatar src={store.logoUrl ?? undefined} alt={store.storeName} fallback={store.storeName} size="lg" className="ring-4 ring-card" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="flex items-center gap-1 font-semibold">
                <StoreIcon className="h-4 w-4" /> {store.storeName}
              </p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <UsersIcon className="h-3.5 w-3.5" /> {store.followerCount} followers
              </p>
            </div>
            <FollowStoreButton sellerId={store.sellerId} />
          </div>
          {store.about && <p className="mt-2 text-sm text-muted-foreground">{store.about}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
