"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { useCompareStore } from "@/store/compare";
import { getProductsByIds } from "@/lib/mock-data";
import { formatMoney } from "@openora/utils";

export default function ComparePage() {
  const ids = useCompareStore((s) => s.productIds);
  const clear = useCompareStore((s) => s.clear);
  const products = getProductsByIds(ids);

  const fields: { label: string; get: (p: (typeof products)[number]) => string }[] = [
    { label: "Price", get: (p) => formatMoney(p.price, p.currency) },
    { label: "Brand", get: (p) => p.brand },
    { label: "Category", get: (p) => p.category },
    { label: "Rating", get: (p) => `★ ${p.rating}` },
    { label: "Stock", get: (p) => (p.stock > 0 ? "In stock" : "Out of stock") },
    { label: "Seller", get: (p) => p.seller.storeName },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Compare products</h1>
          {products.length > 0 && (
            <button onClick={clear} className="text-sm text-destructive">
              Clear all
            </button>
          )}
        </div>

        {products.length === 0 ? (
          <p className="text-muted-foreground">
            Add products with the “Compare” button on a product page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border-b border-border p-2 text-left" />
                  {products.map((p) => (
                    <th key={p.id} className="border-b border-border p-2 text-left">
                      <Link href={`/product/${p.slug}`} className="font-medium hover:text-primary">
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fields.map((f) => (
                  <tr key={f.label}>
                    <td className="border-b border-border p-2 font-medium text-muted-foreground">
                      {f.label}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="border-b border-border p-2">
                        {f.get(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
