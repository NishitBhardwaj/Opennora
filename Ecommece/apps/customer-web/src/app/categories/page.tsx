import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { mockCategories, mockProducts } from "@/lib/mock-data";

export default function CategoriesPage() {
  const counts = mockCategories.map((c) => ({
    name: c,
    count: mockProducts.filter((p) => p.category === c).length,
  }));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Categories</h1>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {counts.map((c) => (
            <Link
              key={c.name}
              href={`/categories/${c.name.toLowerCase()}`}
              className="rounded-xl border border-border bg-card p-6 hover:bg-muted"
            >
              <p className="font-medium">{c.name}</p>
              <p className="text-sm text-muted-foreground">{c.count} products</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
