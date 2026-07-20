"use client";

import Link from "next/link";
import { useWishlistStore } from "@/store/wishlist";
import type { LocalProduct } from "@/lib/mock-data";
import { formatMoney } from "@openora/utils";
import { useLocaleStore } from "@/store/locale";
import { CURRENCIES, formatCurrency } from "@openora/i18n";

export function ProductCard({ product }: { product: LocalProduct }) {
  const toggle = useWishlistStore((s) => s.toggleProduct);
  const wished = useWishlistStore((s) => s.has(product.id));
  const currency = useLocaleStore((s) => s.currency);

  const toSelected = (amount: number, from: string) => {
    const fromDef = CURRENCIES[from] ?? CURRENCIES.USD!;
    const usd = amount / fromDef.rateFromUsd;
    return formatCurrency(usd, currency);
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="aspect-square w-full overflow-hidden bg-muted">
          {product.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          )}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-label="Toggle wishlist"
        className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/80 text-base hover:bg-muted"
      >
        {wished ? "♥" : "♡"}
      </button>
      {product.seller.verified && (
        <span className="absolute left-2 top-2 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
          Verified
        </span>
      )}
      <div className="p-3">
        <p className="text-xs text-muted-foreground">{product.seller.storeName}</p>
        <Link href={`/product/${product.slug}`}>
          <p className="truncate font-medium hover:text-primary">{product.name}</p>
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-semibold">
            {toSelected(product.price, product.currency)}
          </span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {toSelected(product.compareAtPrice, product.currency)}
            </span>
          )}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">
          ★ {product.rating} · {product.reviewCount} reviews
        </div>
      </div>
    </div>
  );
}
