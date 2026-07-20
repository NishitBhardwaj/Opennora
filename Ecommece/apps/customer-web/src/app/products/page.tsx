"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ProductCard } from "@/components/product-card";
import {
  mockProducts,
  mockCategories,
  mockBrands,
} from "@/lib/mock-data";

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("newest");

  const filtered = useMemo(() => {
    let list = mockProducts.filter((p) => p.status === "APPROVED");
    if (query) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.tags.some((t) => t.includes(query.toLowerCase())),
      );
    }
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (brand !== "All") list = list.filter((p) => p.brand === brand);
    list = list.filter((p) => p.rating >= minRating);
    list = list.filter((p) => p.price <= maxPrice);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    const sorted = [...list];
    if (sort === "newest")
      sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === "price_asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "popular") sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    return sorted;
  }, [query, category, brand, minRating, maxPrice, inStockOnly, sort]);

  function onSearch(value: string) {
    setQuery(value);
    if (value.trim()) {
      const names = mockProducts
        .filter((p) => p.name.toLowerCase().includes(value.toLowerCase()))
        .map((p) => p.name)
        .slice(0, 6);
      setSuggestions(names);
    } else {
      setSuggestions([]);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">All Products</h1>

        <div className="relative mb-6">
          <input
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search products…"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
          />
          {suggestions.length > 0 && (
            <div className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-card shadow-sm">
              {suggestions.map((s) => {
                const p = mockProducts.find((x) => x.name === s);
                return (
                  <Link
                    key={s}
                    href={p ? `/product/${p.slug}` : "#"}
                    className="block px-3 py-2 text-sm hover:bg-muted"
                    onClick={() => setSuggestions([])}
                  >
                    {s}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <aside className="space-y-5 text-sm">
            <div>
              <p className="mb-2 font-medium">Category</p>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-2 py-1.5"
              >
                <option>All</option>
                {mockCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-2 font-medium">Brand</p>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-2 py-1.5"
              >
                <option>All</option>
                {mockBrands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-2 font-medium">Min rating: {minRating}★</p>
              <input
                type="range"
                min={0}
                max={5}
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <p className="mb-2 font-medium">Max price: ${maxPrice}</p>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              In stock only
            </label>
          </aside>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {filtered.length} results
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>

            {filtered.length === 0 ? (
              <p className="text-muted-foreground">No products match your filters.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
