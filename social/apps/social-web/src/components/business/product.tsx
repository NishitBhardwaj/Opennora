"use client";

import { ShoppingBagIcon } from "@openora/ui";
import type { ProductReference } from "@/types";

export function ShopButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
    >
      <ShoppingBagIcon className="h-4 w-4" />
      Shop
    </button>
  );
}

export function ProductPreview({ product, onShop }: { product: ProductReference; onShop?: () => void }) {
  const price = new Intl.NumberFormat(undefined, { style: "currency", currency: product.currency }).format(product.price);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
      {product.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.imageUrl} alt={product.name} className="h-14 w-14 rounded-md object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{product.name}</p>
        <p className="text-sm font-semibold text-primary">{price}</p>
        {product.rating > 0 && (
          <p className="text-xs text-muted-foreground">
            ★ {product.rating.toFixed(1)} ({product.reviewCount})
          </p>
        )}
        {product.sellerName && (
          <p className="truncate text-xs text-muted-foreground">{product.sellerName}</p>
        )}
      </div>
      <ShopButton onClick={onShop ?? (() => openMarketplace(product.productId))} />
    </div>
  );
}

export function openMarketplace(productId: string) {
  // Preserve clean separation: purchasing always happens in Marketplace.
  window.open(`http://localhost:3001/product/${productId}`, "_blank", "noopener");
}

export function ProductTagOverlay({ tag }: { tag: { productRef: ProductReference; posX: number; posY: number } }) {
  return (
    <button
      onClick={() => openMarketplace(tag.productRef.productId)}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-foreground shadow"
      style={{ left: `${tag.posX * 100}%`, top: `${tag.posY * 100}%` }}
      title={tag.productRef.name}
    >
      ${tag.productRef.price}
    </button>
  );
}
