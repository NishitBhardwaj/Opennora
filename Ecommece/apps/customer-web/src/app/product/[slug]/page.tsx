"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ProductCard } from "@/components/product-card";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useRecentlyViewedStore } from "@/store/recently-viewed";
import { useCompareStore } from "@/store/compare";
import { getProductBySlug, getProductsBySeller, getProductsByIds } from "@/lib/mock-data";
import { formatMoney } from "@openora/utils";
import { Button } from "@openora/ui/button";
import { ReviewSection } from "@/components/review-section";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const product = getProductBySlug(slug);

  const add = useCartStore((s) => s.add);
  const toggleWish = useWishlistStore((s) => s.toggleProduct);
  const wished = useWishlistStore((s) => (product ? s.has(product.id) : false));
  const addRecent = useRecentlyViewedStore((s) => s.add);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const inCompare = useCompareStore((s) => (product ? s.has(product.id) : false));

  const [variantId, setVariantId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (product) addRecent(product.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="text-muted-foreground">Product not found.</p>
          <Link href="/products" className="text-primary hover:underline">
            Back to products
          </Link>
        </main>
      </div>
    );
  }

  const activeVariant =
    product.variants?.find((v) => v.id === variantId) ?? product.variants?.[0];
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const related = getProductsBySeller(product.seller.slug)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const bundleItems = product.bundle ? getProductsByIds(product.bundle) : [];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-border bg-muted">
            {product.images[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            )}
          </div>
          <div>
            <Link
              href={`/seller/${product.seller.slug}`}
              className="text-sm text-muted-foreground hover:text-primary"
            >
              {product.seller.storeName}
              {product.seller.verified && " ✓"}
            </Link>
            <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
            <div className="mt-2 text-sm text-muted-foreground">
              ★ {product.rating} · {product.reviewCount} reviews
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-2xl font-bold">
                {formatMoney(displayPrice, product.currency)}
              </span>
              {product.compareAtPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatMoney(product.compareAtPrice, product.currency)}
                </span>
              )}
            </div>
            <p className="mt-4 text-muted-foreground">{product.description}</p>

            {product.variants && product.variants.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium">Variants</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setVariantId(v.id)}
                      className={`rounded-lg border px-3 py-1.5 text-sm ${
                        (activeVariant?.id ?? product.variants?.[0]?.id) === v.id
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.subscription && (
              <p className="mt-4 rounded-lg bg-secondary px-3 py-2 text-sm">
                Subscription available: {product.subscription.interval.toLowerCase()} ·
                {" "}
                {formatMoney(product.subscription.price)}/mo
              </p>
            )}

            <p className="mt-4 text-sm">
              {product.stock > 0 ? (
                <span className="text-green-600">In stock</span>
              ) : (
                <span className="text-destructive">Out of stock</span>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => add(product.id)} disabled={product.stock === 0}>
                Add to cart
              </Button>
              <Button variant="outline" onClick={() => toggleWish(product.id)}>
                {wished ? "♥ Saved" : "♡ Wishlist"}
              </Button>
              <Button variant="ghost" onClick={() => toggleCompare(product.id)}>
                {inCompare ? "✓ Comparing" : "Compare"}
              </Button>
            </div>

            <dl className="mt-8 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Category</dt>
                <dd>{product.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Brand</dt>
                <dd>{product.brand}</dd>
              </div>
              {activeVariant && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">SKU</dt>
                  <dd>{activeVariant.sku}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {bundleItems.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">Bundle & save</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {bundleItems.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <ReviewSection product={product} />

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">More from this seller</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
