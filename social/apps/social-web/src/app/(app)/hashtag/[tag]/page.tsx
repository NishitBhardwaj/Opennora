"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Feed } from "@/components/social/feed";
import { hashtagsApi } from "@/lib/social";

export default function HashtagPage() {
  const params = useParams<{ tag: string }>();
  const tag = params.tag;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">#{tag}</h1>
      <Feed
        fetcher={async (cursor) => {
          const res = await hashtagsApi.posts(tag, cursor);
          return { items: res.items, nextCursor: res.nextCursor };
        }}
        emptyTitle={`No posts tagged #${tag}`}
        emptyDescription="Be the first to post with this hashtag."
      />
    </div>
  );
}
