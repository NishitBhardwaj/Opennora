"use client";

import { useEffect, useRef, useState } from "react";
import { useAssistantStore } from "@/store/assistant";
import { Button } from "@openora/ui/button";

export function AiAssistantWidget() {
  const { open, messages, thinking, toggle, ask, reset } = useAssistantStore();
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  if (!open) {
    return (
      <button
        onClick={toggle}
        aria-label="Open AI assistant"
        className="fixed bottom-5 right-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg hover:opacity-90"
      >
        🤖 Ask AI
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex h-[30rem] w-[22rem] max-w-[92vw] flex-col rounded-2xl border border-border bg-background shadow-2xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-sm font-semibold">Openora AI Assistant</span>
        <div className="flex gap-2">
          <button onClick={reset} className="text-xs text-muted-foreground hover:text-foreground">
            Clear
          </button>
          <button onClick={toggle} className="text-xs text-muted-foreground hover:text-foreground">
            Close
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
        {messages.length === 0 && (
          <p className="text-muted-foreground">
            Hi! Ask me about products, shipping, or deals. (Local mock — wire
            the /ai/assistant API for live help.)
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "text-right" : "text-left"}
          >
            <span
              className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 ${
                m.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              {m.content}
            </span>
          </div>
        ))}
        {thinking && <p className="text-muted-foreground">Thinking…</p>}
        <div ref={endRef} />
      </div>
      <form
        className="flex items-center gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          ask(input.trim());
          setInput("");
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything…"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <Button type="submit" size="sm">
          Send
        </Button>
      </form>
    </div>
  );
}
