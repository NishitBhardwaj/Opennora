import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser, Profile } from "@/types";

interface AuthState {
  user: AuthUser | null;
  profile: Profile | null;
  token: string | null;
  refreshToken: string | null;
  setSession: (data: {
    user: AuthUser;
    profile?: Profile | null;
    token: string;
    refreshToken: string;
  }) => void;
  setProfile: (profile: Profile) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      token: null,
      refreshToken: null,
      setSession: ({ user, profile, token, refreshToken }) =>
        set({ user, profile, token, refreshToken }),
      setProfile: (profile) => set({ profile }),
      logout: () => set({ user: null, profile: null, token: null, refreshToken: null }),
      isAuthenticated: () => Boolean(get().token),
    }),
    {
      name: "onn.auth",
      partialize: (s) => ({
        user: s.user,
        profile: s.profile,
        token: s.token,
        refreshToken: s.refreshToken,
      }),
    },
  ),
);
