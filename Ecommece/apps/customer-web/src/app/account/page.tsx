"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { useAuthStore } from "@/store/auth";
import { useWalletStore } from "@/store/wallet";
import { useLoyaltyStore } from "@/store/loyalty";
import { useProfileStore } from "@/store/profile";
import { formatMoney, formatDate } from "@openora/utils";
import { Button } from "@openora/ui/button";

type Tab = "orders" | "returns" | "wallet" | "loyalty" | "addresses" | "payments";

interface LocalOrder {
  id: string;
  createdAt: string;
  total: number;
  status: string;
  items: { productId: string; quantity: number; title?: string; price?: number }[];
}

const TABS: { key: Tab; label: string }[] = [
  { key: "orders", label: "Orders" },
  { key: "returns", label: "Returns & Refunds" },
  { key: "wallet", label: "Wallet" },
  { key: "loyalty", label: "Loyalty" },
  { key: "addresses", label: "Addresses" },
  { key: "payments", label: "Payment Methods" },
];

export default function AccountPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [tab, setTab] = useState<Tab>("orders");

  const wallet = useWalletStore();
  const loyalty = useLoyaltyStore();
  const profile = useProfileStore();

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-md px-4 py-20 text-center">
          <p className="text-muted-foreground">You are not logged in.</p>
          <Link href="/login" className="mt-4 inline-block text-primary hover:underline">
            Login
          </Link>
        </main>
      </div>
    );
  }

  const orders: LocalOrder[] = JSON.parse(localStorage.getItem("openora.orders") ?? "[]");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{user.fullName}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-[200px_1fr]">
          <nav className="flex flex-wrap gap-2 md:flex-col">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-lg px-3 py-2 text-left text-sm ${
                  tab === t.key
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <section className="rounded-xl border border-border bg-card p-5">
            {tab === "orders" && (
              <div>
                <h2 className="mb-4 font-semibold">Order history</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No orders yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.map((o) => (
                      <div key={o.id} className="border-b border-border pb-3">
                        <div className="flex justify-between">
                          <span className="font-mono text-sm">{o.id}</span>
                          <span className="text-sm">{formatDate(o.createdAt)}</span>
                        </div>
                        <div className="mt-1 flex justify-between text-sm">
                          <span>{o.items?.length ?? 0} item(s)</span>
                          <span className="font-semibold">
                            {formatMoney(o.total ?? 0)}
                          </span>
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-xs">
                          {o.status ?? "PENDING"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "returns" && (
              <div>
                <h2 className="mb-4 font-semibold">Returns & refund status</h2>
                <p className="text-sm text-muted-foreground">
                  Start a return from any delivered order. Refund status will
                  appear here once processed by the seller.
                </p>
                <p className="mt-3 text-sm">No active returns.</p>
              </div>
            )}

            {tab === "wallet" && (
              <div>
                <h2 className="mb-4 font-semibold">Wallet</h2>
                <p className="text-3xl font-bold">{formatMoney(wallet.balance)}</p>
                <button
                  onClick={() => wallet.credit(50, "Welcome bonus")}
                  className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                >
                  + Add demo credit
                </button>
                <ul className="mt-4 space-y-1 text-sm">
                  {wallet.transactions.map((t) => (
                    <li key={t.id} className="flex justify-between border-b border-border py-1">
                      <span>{t.reason}</span>
                      <span className={t.type === "CREDIT" ? "text-green-600" : "text-destructive"}>
                        {t.type === "CREDIT" ? "+" : "-"}
                        {formatMoney(t.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "loyalty" && (
              <div>
                <h2 className="mb-4 font-semibold">Loyalty points</h2>
                <p className="text-3xl font-bold">{loyalty.points} pts</p>
                <button
                  onClick={() => loyalty.add(100, "Purchase reward")}
                  className="mt-3 rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                >
                  + Earn demo points
                </button>
                <ul className="mt-4 space-y-1 text-sm">
                  {loyalty.history.map((h) => (
                    <li key={h.id} className="flex justify-between border-b border-border py-1">
                      <span>{h.reason}</span>
                      <span className={h.points >= 0 ? "text-green-600" : "text-destructive"}>
                        {h.points >= 0 ? "+" : ""}
                        {h.points}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "addresses" && (
              <div>
                <h2 className="mb-4 font-semibold">Saved addresses</h2>
                <AddressManager />
              </div>
            )}

            {tab === "payments" && (
              <div>
                <h2 className="mb-4 font-semibold">Payment methods</h2>
                <PaymentManager />
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function AddressManager() {
  const { addresses, addAddress, removeAddress } = useProfileStore();
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [postal, setPostal] = useState("");

  return (
    <div>
      <div className="mb-4 space-y-2">
        <input
          value={line1}
          onChange={(e) => setLine1(e.target.value)}
          placeholder="Street address"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            value={postal}
            onChange={(e) => setPostal(e.target.value)}
            placeholder="Postal"
            className="w-28 rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <Button
          size="sm"
          onClick={() => {
            if (line1 && city) {
              addAddress({
                label: "Home",
                line1,
                city,
                state: "",
                postalCode: postal,
                country: "US",
              });
              setLine1("");
              setCity("");
              setPostal("");
            }
          }}
        >
          Add address
        </Button>
      </div>
      <ul className="space-y-2 text-sm">
        {addresses.map((a) => (
          <li key={a.id} className="flex justify-between border-b border-border py-2">
            <span>
              {a.label}: {a.line1}, {a.city} {a.postalCode}
            </span>
            <button onClick={() => removeAddress(a.id)} className="text-destructive">
              Remove
            </button>
          </li>
        ))}
        {addresses.length === 0 && (
          <li className="text-muted-foreground">No saved addresses.</li>
        )}
      </ul>
    </div>
  );
}

function PaymentManager() {
  const { payments, addPayment, removePayment } = useProfileStore();
  const [label, setLabel] = useState("");

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. Visa •• 4242"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
        <Button
          size="sm"
          onClick={() => {
            if (label) {
              addPayment({ type: "CARD", label });
              setLabel("");
            }
          }}
        >
          Add
        </Button>
      </div>
      <ul className="space-y-2 text-sm">
        {payments.map((p) => (
          <li key={p.id} className="flex justify-between border-b border-border py-2">
            <span>
              {p.type} · {p.label}
            </span>
            <button onClick={() => removePayment(p.id)} className="text-destructive">
              Remove
            </button>
          </li>
        ))}
        {payments.length === 0 && (
          <li className="text-muted-foreground">No saved payment methods.</li>
        )}
      </ul>
    </div>
  );
}
