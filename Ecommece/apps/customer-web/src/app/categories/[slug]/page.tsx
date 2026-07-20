import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { ProductCard } from "@/components/product-card";
import { mockProducts, mockCategories } from "@/lib/mock-data";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const name = mockCategories.find((c) => c.toLowerCase() === slug);
  if (!name) notFound();
  const products = mockProducts.filter((p) => p.category === name);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">{name}</h1>
        {products.length === 0 ? (
          <p className="text-muted-foreground">No products in this category yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
