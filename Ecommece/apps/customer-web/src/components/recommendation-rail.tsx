"use client";

import { useEffect } from "react";
import { ProductCard } from "@/components/product-card";
import { useRecommendationStore } from "@/store/recommendations";
import { useRecentlyViewedStore } from "@/store/recently-viewed";

export function RecommendationRail({
  title = "Recommended for you",
}: {
  title?: string;
}) {
  const { personalized, compute } = useRecommendationStore();
  const viewed = useRecentlyViewedStore((s) => s.productIds);

  useEffect(() => {
    compute(viewed);
  }, [viewed, compute]);

  if (personalized.length === 0) return null;

  return (
    <section className="my-10">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {personalized.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
