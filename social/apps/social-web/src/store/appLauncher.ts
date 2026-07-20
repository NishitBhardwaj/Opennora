import { create } from "zustand";
import type { AppModule } from "@/types";

export const APP_MODULES: AppModule[] = [
  {
    key: "social",
    label: "Social",
    href: "/",
    description: "Connect, share, and discover",
    icon: "social",
  },
  {
    key: "marketplace",
    label: "Marketplace",
    href: "http://localhost:3001",
    description: "Buy and sell products",
    icon: "marketplace",
  },
  {
    key: "jobs",
    label: "Jobs",
    href: "#",
    description: "Hiring and careers",
    icon: "jobs",
  },
  {
    key: "creator",
    label: "Creator Studio",
    href: "#",
    description: "Analytics and monetization",
    icon: "creator",
  },
  {
    key: "business",
    label: "Business Hub",
    href: "/business",
    description: "Company management",
    icon: "business",
  },
  {
    key: "communities",
    label: "Communities",
    href: "/communities",
    description: "Groups, forums & events",
    icon: "social",
  },
  {
    key: "ai",
    label: "AI Assistant",
    href: "#",
    description: "AI across the ecosystem",
    icon: "ai",
  },
];

interface AppLauncherState {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

export const useAppLauncherStore = create<AppLauncherState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),
}));
