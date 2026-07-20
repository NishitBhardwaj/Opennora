import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ProductCard } from "@/components/product-card";
import { FavoriteSellerButton } from "@/components/favorite-seller-button";
import { getProductsBySeller, getSellerBySlug } from "@/lib/mock-data";

export default async function SellerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const seller = getSellerBySlug(slug);
  if (!seller) notFound();
  const products = getProductsBySeller(slug);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="h-32 bg-gradient-to-r from-primary to-accent" />
      <main className="mx-auto max-w-6xl px-4">
        <div className="-mt-12 mb-8 flex items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-background bg-card text-2xl font-bold text-primary">
              {seller.storeName[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {seller.storeName}
                {seller.verified && (
                  <span className="ml-2 text-sm text-primary">✓ Verified</span>
                )}
              </h1>
              <Link
                href="/products"
                className="text-sm text-muted-foreground hover:text-primary"
              >
                View all stores
              </Link>
            </div>
          </div>
          <FavoriteSellerButton slug={slug} />
        </div>
        <h2 className="mb-4 text-lg font-semibold">Products</h2>
        <div className="grid grid-cols-2 gap-4 pb-12 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </main>
    </div>
  );
}
