import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ProductCard } from "@/components/product-card";
import { FlashSaleBanner } from "@/components/flash-sale-banner";
import { RecentlyViewed } from "@/components/recently-viewed";
import { RecommendationRail } from "@/components/recommendation-rail";
import { mockProducts, mockCategories } from "@/lib/mock-data";

export default function HomePage() {
  const featured = mockProducts.filter((p) => p.featured);
  const newest = [...mockProducts]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 4);
  const popular = [...mockProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-accent p-10 text-primary-foreground">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight">
            The marketplace where every seller runs their own store.
          </h1>
          <p className="mt-4 max-w-xl opacity-90">
            Discover products from thousands of independent sellers and check
            out once — all in a single order.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/products"
              className="rounded-lg bg-primary-foreground px-5 py-2.5 font-medium text-primary"
            >
              Browse products
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-primary-foreground/40 px-5 py-2.5 font-medium"
            >
              Become a seller
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap gap-2">
          {mockCategories.map((c) => (
            <Link
              key={c}
              href={`/categories/${c.toLowerCase()}`}
              className="rounded-full border border-border px-4 py-1.5 text-sm hover:bg-muted"
            >
              {c}
            </Link>
          ))}
        </div>
      </section>

      <Section title="Featured" products={featured} />
      <FlashSaleBanner />
      <Section title="Newest" products={newest} />
      <Section title="Popular" products={popular} />
      <RecommendationRail title="Recommended for you" />
      <RecentlyViewed />
    </div>
  );
}

function Section({
  title,
  products,
}: {
  title: string;
  products: typeof mockProducts;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link href="/products" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
