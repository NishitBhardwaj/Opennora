import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
  accessToken: string | null;
  user: { id: string; email: string; role: string } | null;
  setAuth: (data: { accessToken: string; user: AuthState["user"] }) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      setAuth: (data) => set({ accessToken: data.accessToken, user: data.user }),
      logout: () => set({ accessToken: null, user: null }),
    }),
    { name: "openora-seller-auth" },
  ),
);
