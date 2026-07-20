"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    // Local-only auth for the foundation phase.
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }
    const role = email.includes("seller@")
      ? "SELLER"
      : email.includes("admin@")
        ? "ADMIN"
        : "CUSTOMER";
    login({
      id: `local_${email}`,
      email,
      fullName: email.split("@")[0] ?? "User",
      role,
    });
    router.push(role === "SELLER" ? "/seller" : role === "ADMIN" ? "/admin" : "/");
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-20">
      <h1 className="mb-6 text-2xl font-bold">Login to Openora</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Local demo mode — any email/password works. Use <code>seller@</code> or{" "}
        <code>admin@</code> to land on those dashboards.
      </p>
      <form onSubmit={onSubmit} className="space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-lg border border-border bg-background px-3 py-2"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-lg border border-border bg-background px-3 py-2"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-primary py-2.5 font-medium text-primary-foreground"
        >
          Login
        </button>
      </form>
    </main>
  );
}
