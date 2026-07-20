"use client";

import { create } from "zustand";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

interface AssistantState {
  open: boolean;
  messages: AssistantMessage[];
  thinking: boolean;
  toggle: () => void;
  setOpen: (v: boolean) => void;
  ask: (question: string) => Promise<void>;
  reset: () => void;
}

/**
 * AI shopping assistant (stubbed to local mock). When the API is wired, `ask`
 * should POST to /ai/assistant. For now we simulate a reply so the UI works
 * end-to-end without a backend.
 */
export const useAssistantStore = create<AssistantState>((set, get) => ({
  open: false,
  messages: [],
  thinking: false,
  toggle: () => set((s) => ({ open: !s.open })),
  setOpen: (v) => set({ open: v }),
  ask: async (question) => {
    set((s) => ({
      messages: [...s.messages, { role: "user", content: question }],
      thinking: true,
    }));
    // Simulated latency + mock reply (mirrors MockAiProvider.shoppingAssistant).
    await new Promise((r) => setTimeout(r, 600));
    const reply =
      `I'm your Openora assistant (local mock). You asked: "${question}". ` +
      `Try filtering by free shipping, check today's flash sales, or browse top-rated items. ` +
      `Connect the AI API to enable live, personalized help.`;
    set((s) => ({
      messages: [...s.messages, { role: "assistant", content: reply }],
      thinking: false,
    }));
  },
  reset: () => set({ messages: [], thinking: false }),
}));
