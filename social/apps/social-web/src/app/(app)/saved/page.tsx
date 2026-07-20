"use client";

import { Feed } from "@/components/social/feed";
import { bookmarksApi } from "@/lib/social";

export default function SavedPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Saved</h1>
      <Feed
        fetcher={(cursor) => bookmarksApi.list(cursor)}
        emptyTitle="Nothing saved yet"
        emptyDescription="Tap the bookmark icon on any post to save it here."
      />
    </div>
  );
}
