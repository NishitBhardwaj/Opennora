"use client";

import { type ReactNode } from "react";
import { TopNav } from "./top-nav";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="mx-auto flex max-w-7xl">
        <Sidebar />
        <main className="min-w-0 flex-1 border-x border-border px-4 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
