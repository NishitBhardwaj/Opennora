"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar, Card, CardContent, Button } from "@openora/ui";
import { PostComposer } from "@/components/social/post-composer";
import { Feed } from "@/components/social/feed";
import { postsApi, followsApi } from "@/lib/social";
import type { Profile } from "@/types";
import { useAuthStore } from "@/store/auth";

export default function HomePage() {
  const { profile, user } = useAuthStore();
  const [suggested, setSuggested] = useState<Profile[]>([]);

  useEffect(() => {
    followsApi.suggested().then(setSuggested).catch(() => {});
  }, []);

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        {profile && <PostComposer />}
        <Feed fetcher={(cursor) => postsApi.feed(cursor)} />
      </div>

      <aside className="hidden space-y-4 md:block">
        <Card>
          <CardContent className="py-4">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Suggested for you</h2>
            {suggested.length === 0 ? (
              <p className="text-sm text-muted-foreground">No suggestions yet.</p>
            ) : (
              <ul className="space-y-3">
                {suggested.map((s) => (
                  <li key={s.id} className="flex items-center gap-2">
                    <Link href={`/profile/${s.username}`}>
                      <Avatar src={s.avatarUrl ?? undefined} alt={s.displayName} fallback={s.displayName} size="sm" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/profile/${s.username}`} className="block truncate text-sm font-medium hover:underline">
                        {s.displayName}
                      </Link>
                      <span className="block truncate text-xs text-muted-foreground">@{s.username}</span>
                    </div>
                    <Link href={`/profile/${s.username}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
