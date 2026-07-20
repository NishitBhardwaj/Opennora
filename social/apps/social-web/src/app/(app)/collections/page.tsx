"use client";

import { useEffect, useState } from "react";
import { CollectionGrid } from "@/components/business/collection-grid";
import { collectionsApi } from "@/lib/social";
import type { Collection } from "@/types";

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    collectionsApi
      .list()
      .then((r) => setCollections(r.items))
      .catch(() => setCollections([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Collections</h1>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <CollectionGrid collections={collections} />
      )}
    </div>
  );
}
