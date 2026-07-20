"use client";

import { useState, type ReactNode } from "react";
import { cn } from "../utils";

export interface TabItem {
  key: string;
  label: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (key: string) => void;
  className?: string;
}

export function Tabs({ items, value, defaultValue, onValueChange, className }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.key);
  const active = value ?? internal;

  function select(key: string) {
    if (value === undefined) setInternal(key);
    onValueChange?.(key);
  }

  return (
    <div className={cn("flex gap-1 border-b border-border", className)}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => select(item.key)}
          className={cn(
            "relative px-4 py-2.5 text-sm font-medium transition-colors",
            active === item.key
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
          {active === item.key && (
            <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />
          )}
        </button>
      ))}
    </div>
  );
}
