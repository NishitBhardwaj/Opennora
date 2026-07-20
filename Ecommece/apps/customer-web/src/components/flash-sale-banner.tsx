"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { mockFlashSales, mockProducts } from "@/lib/mock-data";

function getProductsBySlug(slugs: string[]) {
  return mockProducts.filter((p) => slugs.includes(p.slug));
}

export function FlashSaleBanner() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (mockFlashSales.length === 0) return null;
  const sale = mockFlashSales[0]!;
  const ends = new Date(sale.endsAt).getTime();
  const diff = Math.max(0, ends - now);
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  const items = getProductsBySlug(sale.productSlugs);

  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-accent to-primary p-6 text-primary-foreground">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-wide opacity-80">
              Flash Sale · {sale.discountPct}% off
            </p>
            <h3 className="text-xl font-bold">{sale.title}</h3>
          </div>
          <div className="rounded-lg bg-background/20 px-4 py-2 font-mono text-lg">
            {h}h {m}m {s}s
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {items.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="rounded-lg bg-background/90 px-3 py-2 text-sm font-medium text-foreground"
            >
              {p.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
