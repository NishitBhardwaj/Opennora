"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { useGiftCardStore } from "@/store/phase4";
import { Button } from "@openora/ui/button";

export default function GiftCardsPage() {
  const { cards, redeem, balanceOf } = useGiftCardStore();
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState(50);
  const [msg, setMsg] = useState("");

  const buy = () => {
    const newCode = `GC-${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    redeem({ code: newCode, balance: amount, currency: "USD" });
    setMsg(`Purchased gift card ${newCode} with $${amount} balance.`);
  };

  const redeemByCode = () => {
    if (cards.find((c) => c.code === code)) setMsg(`Balance: $${balanceOf(code)}`);
    else setMsg("Gift card not found in this browser.");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Gift Cards</h1>
        <p className="mt-2 text-muted-foreground">
          Buy a gift card or redeem one. (Local demo — stored in your browser.)
        </p>

        <div className="mt-6 rounded-xl border border-border p-5">
          <h2 className="font-medium">Buy a gift card</h2>
          <div className="mt-3 flex items-end gap-3">
            <label className="text-sm">
              Amount (USD)
              <input
                type="number"
                value={amount}
                min={1}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1 block w-32 rounded-lg border border-border bg-background px-3 py-2"
              />
            </label>
            <Button onClick={buy}>Purchase</Button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-border p-5">
          <h2 className="font-medium">Redeem</h2>
          <div className="mt-3 flex items-end gap-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="GC-XXXX"
              className="block w-48 rounded-lg border border-border bg-background px-3 py-2 text-sm"
            />
            <Button variant="outline" onClick={redeemByCode}>
              Check balance
            </Button>
          </div>
        </div>

        {msg && <p className="mt-4 text-sm text-primary">{msg}</p>}

        {cards.length > 0 && (
          <div className="mt-6">
            <h2 className="font-medium">Your gift cards</h2>
            <ul className="mt-2 space-y-2">
              {cards.map((c) => (
                <li key={c.code} className="rounded-lg border border-border px-3 py-2 text-sm">
                  {c.code} — ${c.balance} {c.currency}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
