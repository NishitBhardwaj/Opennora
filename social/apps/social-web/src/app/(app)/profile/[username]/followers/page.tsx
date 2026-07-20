"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, Avatar, Button, Skeleton } from "@openora/ui";
import { followsApi } from "@/lib/social";
import type { Profile } from "@/types";

export default function FollowListPage() {
  const params = useParams<{ username: string }>();
  const [list, setList] = useState<Profile[] | null>(null);

  useEffect(() => {
    followsApi
      .list(params.username, "followers")
      .then(setList)
      .catch(() => setList([]));
  }, [params.username]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">@{params.username} · Followers</h1>
      {list === null ? (
        <Skeleton className="h-16 w-full" />
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">No followers yet.</CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/profile/${p.username}`} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-muted">
                <Avatar src={p.avatarUrl ?? undefined} alt={p.displayName} fallback={p.displayName} />
                <div>
                  <p className="text-sm font-medium">{p.displayName}</p>
                  <p className="text-xs text-muted-foreground">@{p.username}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
