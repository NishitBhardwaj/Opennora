"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockProducts, type LocalProduct } from "@/lib/mock-data";

export interface CartItem {
  productId: string;
  quantity: number;
  savedForLater?: boolean;
}

interface CartState {
  items: CartItem[];
  add: (productId: string, quantity?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  saveForLater: (productId: string) => void;
  moveToCart: (productId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (productId, quantity = 1) =>
        set((s) => {
          const existing = s.items.find(
            (i) => i.productId === productId && !i.savedForLater,
          );
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.productId === productId && !i.savedForLater
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...s.items.filter((i) => i.productId !== productId),
              { productId, quantity },
            ],
          };
        }),
      remove: (productId) =>
        set((s) => ({
          items: s.items.filter((i) => i.productId !== productId),
        })),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i,
          ),
        })),
      saveForLater: (productId) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, savedForLater: true } : i,
          ),
        })),
      moveToCart: (productId) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, savedForLater: false } : i,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "openora.cart" },
  ),
);

export function resolveProduct(id: string): LocalProduct | undefined {
  return mockProducts.find((p) => p.id === id);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => {
    const p = resolveProduct(i.productId);
    return p ? sum + p.price * i.quantity : sum;
  }, 0);
}
