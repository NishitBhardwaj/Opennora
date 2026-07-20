"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LocalUser {
  id: string;
  email: string;
  fullName: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
}

interface AuthState {
  user: LocalUser | null;
  isAuthenticated: boolean;
  login: (user: LocalUser) => void;
  logout: () => void;
  update: (patch: Partial<LocalUser>) => void;
}

// Local-only auth for the foundation phase. Will be replaced by the API/JWT
// flow later without changing call sites (same shape).
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      update: (patch) =>
        set((s) => (s.user ? { user: { ...s.user, ...patch } } : s)),
    }),
    { name: "openora.auth" },
  ),
);
