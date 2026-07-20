"use client";

import { create } from "zustand";
import { mockProducts, getProductsByIds } from "@/lib/mock-data";
import type { LocalProduct } from "@/lib/mock-data";

interface RecommendationState {
  personalized: LocalProduct[];
  trending: LocalProduct[];
  compute: (viewedIds: string[]) => void;
}

export const useRecommendationStore = create<RecommendationState>((set) => ({
  personalized: [],
  trending: [...mockProducts].slice(0, 4),
  compute: (viewedIds) => {
    const viewed = getProductsByIds(viewedIds);
    const category = viewed[0]?.category;
    const scored = mockProducts
      .filter((p) => !viewedIds.includes(p.id))
      .filter((p) => (category ? p.category === category : true))
      .slice(0, 8);
    set({ personalized: scored.length ? scored : mockProducts.slice(0, 8) });
  },
}));
