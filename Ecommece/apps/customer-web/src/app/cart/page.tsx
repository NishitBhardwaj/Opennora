"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { useCartStore, resolveProduct, cartSubtotal } from "@/store/cart";
import { formatMoney } from "@openora/utils";
import { Button } from "@openora/ui/button";
import { MARKETPLACE } from "@openora/config";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const saveForLater = useCartStore((s) => s.saveForLater);
  const moveToCart = useCartStore((s) => s.moveToCart);

  const active = items.filter((i) => !i.savedForLater);
  const saved = items.filter((i) => i.savedForLater);
  const subtotal = cartSubtotal(active);
  const shipping =
    subtotal >= MARKETPLACE.freeShippingThreshold || subtotal === 0
      ? 0
      : MARKETPLACE.defaultShippingFee;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Your Cart</h1>
        {active.length === 0 ? (
          <div className="rounded-xl border border-border p-10 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link
              href="/products"
              className="mt-4 inline-block text-primary hover:underline"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              {active.map((item) => {
                const p = resolveProduct(item.productId);
                if (!p) return null;
                return (
                  <div
                    key={item.productId}
                    className="flex gap-4 rounded-xl border border-border bg-card p-4"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {p.images[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <Link
                        href={`/product/${p.slug}`}
                        className="font-medium hover:text-primary"
                      >
                        {p.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {formatMoney(p.price, p.currency)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            setQuantity(item.productId, Number(e.target.value))
                          }
                          className="h-8 w-16 rounded-lg border border-border bg-background px-2 text-sm"
                        />
                        <button
                          className="text-sm text-muted-foreground hover:text-primary"
                          onClick={() => saveForLater(item.productId)}
                        >
                          Save for later
                        </button>
                        <button
                          className="text-sm text-destructive"
                          onClick={() => remove(item.productId)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="font-semibold">
                      {formatMoney(p.price * item.quantity, p.currency)}
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="h-fit rounded-xl border border-border bg-card p-5">
              <h2 className="mb-3 font-semibold">Summary</h2>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{shipping === 0 ? "Free" : formatMoney(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-semibold">
                  <span>Total</span>
                  <span>{formatMoney(subtotal + shipping)}</span>
                </div>
              </div>
              <Link href="/checkout" className="mt-4 block">
                <Button className="w-full">Checkout</Button>
              </Link>
            </aside>
          </div>
        )}

        {saved.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-semibold">Saved for later</h2>
            <div className="space-y-3">
              {saved.map((item) => {
                const p = resolveProduct(item.productId);
                if (!p) return null;
                return (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
                  >
                    <span>{p.name}</span>
                    <button
                      className="text-sm text-primary hover:underline"
                      onClick={() => moveToCart(item.productId)}
                    >
                      Move to cart
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
