"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

export default function RegisterPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "CUSTOMER" as "CUSTOMER" | "SELLER",
  });
  const [error, setError] = useState<string | null>(null);

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }) as typeof form);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.fullName || !form.email || form.password.length < 8) {
      setError("Name, email, and a password of 8+ chars are required.");
      return;
    }
    login({
      id: `local_${form.email}`,
      email: form.email,
      fullName: form.fullName,
      role: form.role,
    });
    router.push(form.role === "SELLER" ? "/seller" : "/");
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-20">
      <h1 className="mb-6 text-2xl font-bold">Create your Openora account</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <input
          required
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          placeholder="Full name"
          className="w-full rounded-lg border border-border bg-background px-3 py-2"
        />
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder="Email"
          className="w-full rounded-lg border border-border bg-background px-3 py-2"
        />
        <input
          type="password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          placeholder="Password (min 8 chars)"
          className="w-full rounded-lg border border-border bg-background px-3 py-2"
        />
        <label className="block text-sm text-muted-foreground">
          I want to:
          <select
            value={form.role}
            onChange={(e) => update("role", e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
          >
            <option value="CUSTOMER">Shop as a customer</option>
            <option value="SELLER">Sell on Openora</option>
          </select>
        </label>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-primary py-2.5 font-medium text-primary-foreground"
        >
          Create account
        </button>
      </form>
    </main>
  );
}
