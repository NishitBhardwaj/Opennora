"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { useCartStore, resolveProduct, cartSubtotal } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { formatMoney } from "@openora/utils";
import { Button } from "@openora/ui/button";
import { MARKETPLACE, FEATURES } from "@openora/config";
import {
  mockCoupons,
  applyCoupon,
} from "@/lib/mock-data";

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items.filter((i) => !i.savedForLater));
  const clear = useCartStore((s) => s.clear);
  const user = useAuthStore((s) => s.user);
  const [placed, setPlaced] = useState<string | null>(null);
  const [method, setMethod] = useState<"cod" | "stripe" | "razorpay">("cod");
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  const subtotal = cartSubtotal(items);
  const shipping =
    subtotal >= MARKETPLACE.freeShippingThreshold || subtotal === 0
      ? 0
      : MARKETPLACE.defaultShippingFee;
  const total = Math.max(0, subtotal - discount) + shipping;

  function applyEnteredCoupon() {
    const coupon = mockCoupons.find(
      (c) => c.code.toLowerCase() === code.trim().toLowerCase(),
    );
    if (!coupon) {
      setCouponError("Invalid coupon code");
      setDiscount(0);
      return;
    }
    const d = applyCoupon(coupon, subtotal);
    if (d <= 0) {
      setCouponError("Coupon not applicable to your cart");
      setDiscount(0);
      return;
    }
    setDiscount(d);
    setCouponError(null);
  }

  function placeOrder() {
    const orderId = `OR-${Date.now().toString(36).toUpperCase()}`;
    if (user) {
      const orders = JSON.parse(localStorage.getItem("openora.orders") ?? "[]");
      orders.push({
        id: orderId,
        createdAt: new Date().toISOString(),
        total,
        subtotal,
        discount,
        status: "PENDING",
        items: items.map((i) => ({ ...i })),
      });
      localStorage.setItem("openora.orders", JSON.stringify(orders));
    }
    clear();
    setPlaced(orderId);
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-xl px-4 py-20 text-center">
          <div className="rounded-xl border border-border bg-card p-10">
            <h1 className="text-2xl font-bold text-primary">Order confirmed</h1>
            <p className="mt-2 text-muted-foreground">
              Your order <span className="font-mono">{placed}</span> has been
              placed.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
            >
              Continue shopping
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-xl px-4 py-20 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/products" className="mt-4 inline-block text-primary hover:underline">
            Browse products
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-6 md:col-span-2">
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-3 font-semibold">Shipping address</h2>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, city, state, postal code, country"
                rows={3}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-3 font-semibold">Coupon</h2>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter coupon code"
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
                <Button variant="outline" onClick={applyEnteredCoupon}>
                  Apply
                </Button>
              </div>
              {couponError && (
                <p className="mt-2 text-sm text-destructive">{couponError}</p>
              )}
              {discount > 0 && (
                <p className="mt-2 text-sm text-green-600">
                  Coupon applied: -{formatMoney(discount)}
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                Try: WELCOME10, SAVE20, FREESHIP, TECHNEST15
              </p>
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-3 font-semibold">Payment method</h2>
              <div className="space-y-2">
                {FEATURES.payments.cod && (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="pay"
                      checked={method === "cod"}
                      onChange={() => setMethod("cod")}
                    />
                    Cash on Delivery
                  </label>
                )}
                {FEATURES.payments.stripe && (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="pay"
                      checked={method === "stripe"}
                      onChange={() => setMethod("stripe")}
                    />
                    Stripe (Card)
                  </label>
                )}
                {FEATURES.payments.razorpay && (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="pay"
                      checked={method === "razorpay"}
                      onChange={() => setMethod("razorpay")}
                    />
                    Razorpay
                  </label>
                )}
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Order summary</h2>
            <div className="max-h-48 space-y-2 overflow-auto text-sm">
              {items.map((i) => {
                const p = resolveProduct(i.productId);
                if (!p) return null;
                return (
                  <div key={i.productId} className="flex justify-between">
                    <span className="truncate pr-2">
                      {p.name} × {i.quantity}
                    </span>
                    <span>{formatMoney(p.price * i.quantity)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatMoney(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shipping === 0 ? "Free" : formatMoney(shipping)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
            <Button className="mt-4 w-full" onClick={placeOrder}>
              Place order
            </Button>
          </aside>
        </div>
      </main>
    </div>
  );
}
