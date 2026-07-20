"use client";

import { useRecentlyViewedStore } from "@/store/recently-viewed";
import { mockProducts } from "@/lib/mock-data";
import { ProductCard } from "@/components/product-card";

export function RecentlyViewed() {
  const ids = useRecentlyViewedStore((s) => s.productIds);
  if (ids.length === 0) return null;
  const items = mockProducts.filter((p) => ids.includes(p.id)).slice(0, 8);
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="mb-4 text-xl font-semibold">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
