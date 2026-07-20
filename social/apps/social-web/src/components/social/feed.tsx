"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner, EmptyState, CompassIcon } from "@openora/ui";
import { PostCard } from "./post-card";
import type { FeedResponse, Post } from "@/types";

export function Feed({
  fetcher,
  emptyTitle = "Nothing here yet",
  emptyDescription = "Follow people or explore to see posts in your feed.",
}: {
  fetcher: (cursor?: string) => Promise<FeedResponse>;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [items, setItems] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const currentUserId = useCurrentUserId();

  async function load(initial: boolean) {
    const c = initial ? undefined : cursor ?? undefined;
    if (initial) setLoading(true);
    else setLoadingMore(true);
    try {
      const res = await fetcher(c);
      setItems((prev) => (initial ? res.items : [...prev, ...res.items]));
      setCursor(res.nextCursor);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="flex justify-center py-10">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<CompassIcon className="h-8 w-8" />} title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          {items.map((p) => (
            <PostCard key={p.id} post={p} currentUserId={currentUserId} />
          ))}
          {cursor && (
            <div className="flex justify-center py-4">
              <button
                className="text-sm text-primary hover:underline disabled:opacity-50"
                disabled={loadingMore}
                onClick={() => load(false)}
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { useAuthStore } from "@/store/auth";
function useCurrentUserId(): string | undefined {
  const user = useAuthStore((s) => s.user);
  return user?.id;
}
