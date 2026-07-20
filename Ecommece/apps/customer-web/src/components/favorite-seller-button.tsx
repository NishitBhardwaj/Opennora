"use client";

import { useWishlistStore } from "@/store/wishlist";
import { Button } from "@openora/ui/button";

export function FavoriteSellerButton({ slug }: { slug: string }) {
  const toggle = useWishlistStore((s) => s.toggleFavoriteSeller);
  const isFav = useWishlistStore((s) => s.isFavoriteSeller(slug));

  return (
    <Button variant="outline" size="sm" onClick={() => toggle(slug)}>
      {isFav ? "★ Favorited" : "☆ Favorite seller"}
    </Button>
  );
}
