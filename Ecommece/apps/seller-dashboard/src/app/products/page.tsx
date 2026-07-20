"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

type Product = {
  id: string;
  name: string;
  basePrice: number;
  status: string;
};

export default function SellerProducts() {
  const token = useAuthStore((s) => s.accessToken);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  async function load() {
    if (!token) return;
    const seller = await apiFetch<any>("/sellers/me", { token });
    if (seller?.id) {
      const list = await apiFetch<Product[]>(`/products?sellerId=${seller.id}`);
      setProducts(list);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await apiFetch("/products", {
      method: "POST",
      token,
      body: JSON.stringify({
        name,
        basePrice: Number(price),
        initialStock: Number(stock),
      }),
    });
    setName("");
    setPrice("");
    setStock("");
    load();
  }

  if (!token) {
    return (
      <main className="p-10">
        <a href="/login" className="text-[#6d28d9] underline">
          Login to manage products
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold text-[#6d28d9]">My Products</h1>

      <form onSubmit={create} className="mb-8 flex gap-2">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product name"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
        />
        <input
          required
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          className="w-24 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
        />
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          className="w-24 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#6d28d9] px-4 py-2 font-medium text-white"
        >
          Add
        </button>
      </form>

      <ul className="space-y-2">
        {products.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3"
          >
            <span>{p.name}</span>
            <span className="text-sm text-zinc-400">
              ${p.basePrice.toFixed(2)} · {p.status}
            </span>
          </li>
        ))}
        {products.length === 0 && (
          <li className="text-zinc-500">No products yet.</li>
        )}
      </ul>
    </main>
  );
}
