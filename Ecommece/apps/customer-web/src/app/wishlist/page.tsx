"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { useWishlistStore } from "@/store/wishlist";
import { mockProducts } from "@/lib/mock-data";
import { ProductCard } from "@/components/product-card";
import { Button } from "@openora/ui/button";

export default function WishlistPage() {
  const lists = useWishlistStore((s) => s.lists);
  const activeListId = useWishlistStore((s) => s.activeListId);
  const setActiveList = useWishlistStore((s) => s.setActiveList);
  const createList = useWishlistStore((s) => s.createList);
  const removeList = useWishlistStore((s) => s.removeList);
  const favoriteSellers = useWishlistStore((s) => s.favoriteSellerSlugs);
  const shareUrl = useWishlistStore((s) => s.shareUrl);

  const [newName, setNewName] = useState("");

  const active = lists.find((l) => l.id === activeListId) ?? lists[0]!;
  const items = mockProducts.filter((p) => active.productIds.includes(p.id));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Wishlists</h1>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {lists.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveList(l.id)}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                l.id === activeListId
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted"
              }`}
            >
              {l.name} ({l.productIds.length})
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newName.trim()) createList(newName.trim());
              setNewName("");
            }}
            className="flex items-center gap-2"
          >
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New list name"
              className="h-8 rounded-lg border border-border bg-background px-2 text-sm"
            />
            <Button size="sm" type="submit">
              Add
            </Button>
          </form>
          {lists.length > 1 && (
            <button
              onClick={() => removeList(active.id)}
              className="text-sm text-destructive"
            >
              Delete list
            </button>
          )}
          <button
            onClick={() => navigator.clipboard?.writeText(shareUrl(active.id))}
            className="text-sm text-primary hover:underline"
          >
            Share
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-muted-foreground">
            This list is empty. Tap the ♡ on a product to save it.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {favoriteSellers.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-semibold">
              Favorite sellers ({favoriteSellers.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {favoriteSellers.map((slug) => (
                <Link
                  key={slug}
                  href={`/seller/${slug}`}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted"
                >
                  {slug}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
