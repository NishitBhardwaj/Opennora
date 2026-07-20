"use client";

import { useTheme } from "@openora/ui/theme";

export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted"
    >
      {resolved === "dark" ? "☀" : "☾"}
    </button>
  );
}
