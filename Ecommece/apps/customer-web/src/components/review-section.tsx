"use client";

import { useState } from "react";
import type { LocalProduct } from "@/lib/mock-data";
import { useAuthStore } from "@/store/auth";

function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "text-xl" : "text-sm";
  return (
    <span className={`${cls} text-accent`} aria-label={`${value} stars`}>
      {"★".repeat(value)}
      <span className="text-muted-foreground">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export function ReviewSection({ product }: { product: LocalProduct }) {
  const user = useAuthStore((s) => s.user);
  const reviews = product.reviews ?? [];
  const [helpful, setHelpful] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState({
    rating: 5,
    title: "",
    comment: "",
    media: [] as string[],
  });
  const [submitted, setSubmitted] = useState(false);

  function vote(id: string) {
    setHelpful((h) => ({ ...h, [id]: !h[id] }));
  }

  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Reviews ({reviews.length})</h2>
        <span className="text-sm text-muted-foreground">
          ★ {product.rating} average
        </span>
      </div>

      {user && !submitted && (
        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium">Write a review</p>
          <div className="mb-2 flex items-center gap-2">
            <Stars value={draft.rating} size="lg" />
            <input
              type="range"
              min={1}
              max={5}
              value={draft.rating}
              onChange={(e) =>
                setDraft((d) => ({ ...d, rating: Number(e.target.value) }))
              }
            />
          </div>
          <input
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder="Title"
            className="mb-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            value={draft.comment}
            onChange={(e) => setDraft((d) => ({ ...d, comment: e.target.value }))}
            placeholder="Share your experience…"
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={() => setSubmitted(true)}
            className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Submit review
          </button>
        </div>
      )}

      <div className="space-y-4">
        {reviews.length === 0 && (
          <p className="text-sm text-muted-foreground">No reviews yet.</p>
        )}
        {reviews.map((r) => (
          <div key={r.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {r.author}
                  {r.verified && (
                    <span className="ml-2 rounded-full bg-green-600/10 px-2 py-0.5 text-xs text-green-600">
                      Verified purchase
                    </span>
                  )}
                </p>
                <Stars value={r.rating} />
              </div>
            </div>
            <p className="mt-2 font-medium">{r.title}</p>
            <p className="text-sm text-muted-foreground">{r.comment}</p>
            {r.media.length > 0 && (
              <div className="mt-2 flex gap-2">
                {r.media.map((m, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={m}
                    alt="review media"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ))}
              </div>
            )}
            {r.sellerReply && (
              <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-sm">
                <span className="font-medium">Seller: </span>
                {r.sellerReply}
              </p>
            )}
            <button
              onClick={() => vote(r.id)}
              className="mt-2 text-xs text-muted-foreground hover:text-primary"
            >
              👍 Helpful ({r.helpfulVotes + (helpful[r.id] ? 1 : 0)})
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
