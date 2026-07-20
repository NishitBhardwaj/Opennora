"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistList {
  id: string;
  name: string;
  productIds: string[];
}

interface WishlistState {
  lists: WishlistList[];
  favoriteSellerSlugs: string[];
  activeListId: string;
  createList: (name: string) => string;
  renameList: (id: string, name: string) => void;
  removeList: (id: string) => void;
  setActiveList: (id: string) => void;
  toggleProduct: (productId: string, listId?: string) => void;
  removeProduct: (productId: string, listId: string) => void;
  has: (productId: string) => boolean;
  toggleFavoriteSeller: (slug: string) => void;
  isFavoriteSeller: (slug: string) => boolean;
  shareUrl: (listId: string) => string;
  clear: () => void;
}

const DEFAULT_LIST = "wl_default";

function makeId() {
  return `wl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      lists: [{ id: DEFAULT_LIST, name: "My Wishlist", productIds: [] }],
      favoriteSellerSlugs: [],
      activeListId: DEFAULT_LIST,

      createList: (name) => {
        const id = makeId();
        set((s) => ({
          lists: [...s.lists, { id, name, productIds: [] }],
          activeListId: id,
        }));
        return id;
      },
      renameList: (id, name) =>
        set((s) => ({
          lists: s.lists.map((l) => (l.id === id ? { ...l, name } : l)),
        })),
      removeList: (id) =>
        set((s) => {
          if (s.lists.length <= 1) return s;
          const remaining = s.lists.filter((l) => l.id !== id);
          return {
            lists: remaining,
            activeListId:
              s.activeListId === id ? remaining[0]!.id : s.activeListId,
          };
        }),
      setActiveList: (id) => set({ activeListId: id }),

      toggleProduct: (productId, listId) =>
        set((s) => {
          const target = listId ?? s.activeListId;
          return {
            lists: s.lists.map((l) => {
              if (l.id !== target) return l;
              const has = l.productIds.includes(productId);
              return {
                ...l,
                productIds: has
                  ? l.productIds.filter((id) => id !== productId)
                  : [...l.productIds, productId],
              };
            }),
          };
        }),
      removeProduct: (productId, listId) =>
        set((s) => ({
          lists: s.lists.map((l) =>
            l.id === listId
              ? { ...l, productIds: l.productIds.filter((id) => id !== productId) }
              : l,
          ),
        })),
      has: (productId) =>
        get().lists.some((l) => l.productIds.includes(productId)),

      toggleFavoriteSeller: (slug) =>
        set((s) => ({
          favoriteSellerSlugs: s.favoriteSellerSlugs.includes(slug)
            ? s.favoriteSellerSlugs.filter((x) => x !== slug)
            : [...s.favoriteSellerSlugs, slug],
        })),
      isFavoriteSeller: (slug) => get().favoriteSellerSlugs.includes(slug),

      shareUrl: (listId) => {
        if (typeof window === "undefined") return "";
        return `${window.location.origin}/wishlist?list=${listId}`;
      },
      clear: () =>
        set({
          lists: [{ id: DEFAULT_LIST, name: "My Wishlist", productIds: [] }],
          favoriteSellerSlugs: [],
          activeListId: DEFAULT_LIST,
        }),
    }),
    { name: "openora.wishlist" },
  ),
);
