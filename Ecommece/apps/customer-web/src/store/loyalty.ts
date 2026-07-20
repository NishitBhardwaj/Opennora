"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LoyaltyState {
  points: number;
  history: { id: string; points: number; reason: string; at: string }[];
  add: (points: number, reason: string) => void;
  redeem: (points: number, reason: string) => void;
}

export const useLoyaltyStore = create<LoyaltyState>()(
  persist(
    (set) => ({
      points: 0,
      history: [],
      add: (points, reason) =>
        set((s) => ({
          points: s.points + points,
          history: [
            { id: `lp_${Date.now()}`, points, reason, at: new Date().toISOString() },
            ...s.history,
          ],
        })),
      redeem: (points, reason) =>
        set((s) => ({
          points: Math.max(0, s.points - points),
          history: [
            { id: `lp_${Date.now()}`, points: -points, reason, at: new Date().toISOString() },
            ...s.history,
          ],
        })),
    }),
    { name: "openora.loyalty" },
  ),
);
