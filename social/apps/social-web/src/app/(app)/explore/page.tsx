"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, Tabs, Spinner } from "@openora/ui";
import { Feed } from "@/components/social/feed";
import { postsApi, hashtagsApi, followsApi } from "@/lib/social";
import type { Profile, Hashtag } from "@/types";
import { useAuthStore } from "@/store/auth";

export default function ExplorePage() {
  const [tab, setTab] = useState("trending");
  const [tags, setTags] = useState<Hashtag[]>([]);
  const [people, setPeople] = useState<Profile[]>([]);
  const { profile } = useAuthStore();

  useEffect(() => {
    hashtagsApi.trending().then(setTags).catch(() => {});
    followsApi.suggested().then(setPeople).catch(() => {});
  }, []);

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <Tabs
          items={[
            { key: "trending", label: "Trending" },
            { key: "latest", label: "Latest" },
          ]}
          value={tab}
          onValueChange={setTab}
        />
        <Feed
          fetcher={(cursor) => (tab === "trending" ? postsApi.explore(cursor) : postsApi.explore(cursor))}
        />
      </div>

      <aside className="hidden space-y-4 md:block">
        <Card>
          <CardContent className="py-4">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Trending hashtags</h2>
            {tags.length === 0 ? (
              <p className="text-sm text-muted-foreground">No trending tags.</p>
            ) : (
              <ul className="space-y-2">
                {tags.map((t) => (
                  <li key={t.id}>
                    <a href={`/hashtag/${t.tag}`} className="text-sm font-medium text-primary hover:underline">
                      #{t.tag}
                    </a>
                    <span className="ml-2 text-xs text-muted-foreground">{t.postCount} posts</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-4">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">People to follow</h2>
            {people.length === 0 ? (
              <p className="text-sm text-muted-foreground">No suggestions.</p>
            ) : (
              <ul className="space-y-3">
                {people.map((p) => (
                  <li key={p.id} className="flex items-center gap-2">
                    <a href={`/profile/${p.username}`}>
                      <span className="block truncate text-sm font-medium hover:underline">{p.displayName}</span>
                      <span className="block truncate text-xs text-muted-foreground">@{p.username}</span>
                    </a>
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
