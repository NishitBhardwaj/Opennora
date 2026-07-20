"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { useMembershipStore } from "@/store/phase4";
import { Button } from "@openora/ui/button";

const PLANS = [
  { id: "prime_monthly", name: "Openora Prime", price: 9.99, perks: ["Free 2-day shipping", "Exclusive deals", "Early access to drops"] },
  { id: "prime_yearly", name: "Openora Prime+", price: 99, perks: ["All Prime perks", "Priority support", "Cashback 2%"] },
];

export default function MembershipPage() {
  const { subscribed, planName, subscribe, cancel } = useMembershipStore();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-bold">Membership</h1>
        <p className="mt-2 text-muted-foreground">
          Subscribe for free shipping, exclusive deals, and perks — like Amazon Prime.
        </p>

        {subscribed && (
          <div className="mt-6 rounded-xl border border-primary/40 bg-primary/10 p-4">
            <p className="font-medium">You&apos;re a member of {planName}.</p>
            <Button variant="outline" className="mt-3" onClick={cancel}>
              Cancel membership
            </Button>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PLANS.map((p) => (
            <div key={p.id} className="rounded-xl border border-border p-5">
              <h2 className="text-lg font-semibold">{p.name}</h2>
              <p className="mt-1 text-2xl font-bold">
                ${p.price}
                <span className="text-sm font-normal text-muted-foreground">/mo</span>
              </p>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {p.perks.map((perk) => (
                  <li key={perk}>• {perk}</li>
                ))}
              </ul>
              <Button
                className="mt-4 w-full"
                onClick={() => subscribe(p.id, p.name)}
                disabled={subscribed}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
