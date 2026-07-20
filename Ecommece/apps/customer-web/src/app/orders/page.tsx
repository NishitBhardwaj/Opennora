"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SiteHeader } from "@/components/site-header";
import { useAuthStore } from "@/store/auth";
import { formatDate } from "@openora/utils";

interface LocalOrder {
  id: string;
  createdAt: string;
  total: number;
  status: string;
  items: { productId: string; quantity: number }[];
}

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user);
  const orders = useMemo<LocalOrder[]>(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("openora.orders") ?? "[]");
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">My Orders</h1>
        {!user ? (
          <p className="text-muted-foreground">
            <Link href="/login" className="text-primary hover:underline">
              Login
            </Link>{" "}
            to see your orders.
          </p>
        ) : orders.length === 0 ? (
          <p className="text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">{o.id}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(o.createdAt)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span>{o.items.length} item(s)</span>
                  <span className="font-semibold">${o.total.toFixed(2)}</span>
                </div>
                <span className="mt-2 inline-block rounded-full bg-secondary px-2 py-0.5 text-xs">
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
