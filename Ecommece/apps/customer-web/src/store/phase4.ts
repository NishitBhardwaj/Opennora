"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MembershipState {
  planId: string | null;
  planName: string | null;
  subscribed: boolean;
  subscribe: (planId: string, planName: string) => void;
  cancel: () => void;
}

export const useMembershipStore = create<MembershipState>()(
  persist(
    (set) => ({
      planId: null,
      planName: null,
      subscribed: false,
      subscribe: (planId, planName) =>
        set({ planId, planName, subscribed: true }),
      cancel: () => set({ planId: null, planName: null, subscribed: false }),
    }),
    { name: "openora.membership" },
  ),
);

export interface LocalGiftCard {
  code: string;
  balance: number;
  currency: string;
}

interface GiftCardState {
  cards: LocalGiftCard[];
  redeem: (card: LocalGiftCard) => void;
  balanceOf: (code: string) => number;
}

export const useGiftCardStore = create<GiftCardState>()(
  persist(
    (set, get) => ({
      cards: [],
      redeem: (card) => set((s) => ({ cards: [...s.cards, card] })),
      balanceOf: (code) => get().cards.find((c) => c.code === code)?.balance ?? 0,
    }),
    { name: "openora.giftcards" },
  ),
);
