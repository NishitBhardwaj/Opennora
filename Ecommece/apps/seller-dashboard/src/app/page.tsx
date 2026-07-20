"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import { ThemeToggle, Card, CardHeader, CardTitle, CardContent } from "@openora/ui";

export default function SellerDashboard() {
  const token = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch("/sellers/me", { token })
      .then(setStore)
      .catch(() => setStore(null))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center justify-between border-b border-border px-6">
        <span className="text-xl font-bold text-primary">Openora Seller</span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{user?.email}</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-8">
        <h1 className="mb-6 text-2xl font-bold">Seller Dashboard</h1>
        {!token ? (
          <a href="/login" className="text-primary underline">
            Login to access your dashboard
          </a>
        ) : loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : store?.error ? (
          <div className="rounded-lg border border-accent/40 bg-accent/10 p-4 text-sm">
            Your seller account is pending approval.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Store" value={store?.storeName ?? "-"} />
            <Stat label="Products" value={store?._count?.products ?? 0} />
            <Stat label="Followers" value={store?._count?.followers ?? 0} />
          </div>
        )}
        {token && !store?.error && (
          <div className="mt-8">
            <a
              href="/products"
              className="text-sm text-primary hover:underline"
            >
              Manage products →
            </a>
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-normal text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
