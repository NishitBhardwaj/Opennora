"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CompareState {
  productIds: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  clear: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: (productId) =>
        set((s) => {
          if (s.productIds.includes(productId)) {
            return { productIds: s.productIds.filter((id) => id !== productId) };
          }
          // Limit comparison to 4 products.
          const next = [...s.productIds, productId].slice(-4);
          return { productIds: next };
        }),
      has: (productId) => get().productIds.includes(productId),
      clear: () => set({ productIds: [] }),
    }),
    { name: "openora.compare" },
  ),
);
