"use client";

import { Card, CardContent } from "@openora/ui";
import { GridIcon } from "@openora/ui";
import { ProductPreview } from "./product";
import type { Collection } from "@/types";

export function CollectionGrid({ collections }: { collections: Collection[] }) {
  if (collections.length === 0) {
    return <p className="text-sm text-muted-foreground">No collections yet.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {collections.map((c) => (
        <Card key={c.id}>
          <CardContent className="py-4">
            <div className="mb-3 flex items-center gap-2">
              <GridIcon className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">{c.name}</h3>
            </div>
            {c.description && <p className="mb-3 text-sm text-muted-foreground">{c.description}</p>}
            <div className="space-y-2">
              {c.products.slice(0, 4).map((p) => (
                <ProductPreview key={p.productRef.id} product={p.productRef} />
              ))}
              {c.products.length === 0 && (
                <p className="text-sm text-muted-foreground">No products in this collection.</p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
