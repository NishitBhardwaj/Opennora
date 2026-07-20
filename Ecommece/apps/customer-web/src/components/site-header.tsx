"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cart";
import { ThemeToggle } from "@openora/ui";
import { useAuthStore } from "@/store/auth";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { AiAssistantWidget } from "@/components/ai-assistant-widget";

export function SiteHeader() {
  const count = useCartStore((s) =>
    s.items.filter((i) => !i.savedForLater).reduce((n, i) => n + i.quantity, 0),
  );
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-primary">
              Openora
            </Link>
          <nav className="hidden items-center gap-4 text-sm sm:flex">
            <Link href="/products" className="hover:text-primary">
              Products
            </Link>
            <Link href="/categories" className="hover:text-primary">
              Categories
            </Link>
            <Link href="/membership" className="hover:text-primary">
              Prime
            </Link>
            <Link href="/gift-cards" className="hover:text-primary">
              Gift Cards
            </Link>
          </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <LocaleSwitcher />
            </div>
            <ThemeToggle />
            <Link
              href="/cart"
              className="relative inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm hover:bg-muted"
            >
              Cart
              {count > 0 && (
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>
            {user ? (
              <Link
                href="/account"
                className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm text-primary-foreground"
              >
                {user.fullName.split(" ")[0]}
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm hover:bg-muted"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>
      <AiAssistantWidget />
    </>
  );
}
