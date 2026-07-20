"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface SavedPaymentMethod {
  id: string;
  type: "CARD" | "UPI" | "WALLET";
  label: string; // e.g. "Visa •• 4242"
  isDefault?: boolean;
}

interface ProfileState {
  addresses: SavedAddress[];
  payments: SavedPaymentMethod[];
  addAddress: (a: Omit<SavedAddress, "id">) => void;
  removeAddress: (id: string) => void;
  addPayment: (p: Omit<SavedPaymentMethod, "id">) => void;
  removePayment: (id: string) => void;
}

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      addresses: [],
      payments: [],
      addAddress: (a) =>
        set((s) => ({ addresses: [...s.addresses, { ...a, id: id("addr") }] })),
      removeAddress: (id) =>
        set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
      addPayment: (p) =>
        set((s) => ({ payments: [...s.payments, { ...p, id: id("pm") }] })),
      removePayment: (id) =>
        set((s) => ({ payments: s.payments.filter((p) => p.id !== id) })),
    }),
    { name: "openora.profile" },
  ),
);
