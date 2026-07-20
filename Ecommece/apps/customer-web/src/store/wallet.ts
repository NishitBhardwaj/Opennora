"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WalletState {
  balance: number;
  transactions: { id: string; amount: number; type: "CREDIT" | "DEBIT"; reason: string; at: string }[];
  credit: (amount: number, reason: string) => void;
  debit: (amount: number, reason: string) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      balance: 0,
      transactions: [],
      credit: (amount, reason) =>
        set((s) => ({
          balance: s.balance + amount,
          transactions: [
            { id: `wt_${Date.now()}`, amount, type: "CREDIT", reason, at: new Date().toISOString() },
            ...s.transactions,
          ],
        })),
      debit: (amount, reason) =>
        set((s) => ({
          balance: Math.max(0, s.balance - amount),
          transactions: [
            { id: `wt_${Date.now()}`, amount, type: "DEBIT", reason, at: new Date().toISOString() },
            ...s.transactions,
          ],
        })),
    }),
    { name: "openora.wallet" },
  ),
);
