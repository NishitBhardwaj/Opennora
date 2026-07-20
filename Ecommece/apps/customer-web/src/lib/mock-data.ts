import type { ProductStatus } from "@openora/types";

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Color: Red, Size: M"
  optionValues: Record<string, string>;
  price: number;
  sku: string;
  stock: number;
}

export interface LocalReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  media: string[];
  verified: boolean;
  helpfulVotes: number;
  createdAt: string;
  sellerReply?: string;
}

export interface LocalProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  images: string[];
  category: string;
  brand: string;
  seller: { id: string; storeName: string; slug: string; verified?: boolean };
  rating: number;
  reviewCount: number;
  stock: number;
  status: ProductStatus;
  createdAt: string;
  featured?: boolean;
  tags: string[];
  variants?: ProductVariant[];
  reviews?: LocalReview[];
  digital?: boolean;
  subscription?: { interval: "MONTHLY" | "WEEKLY"; price: number };
  bundle?: string[]; // product ids
}

export const mockProducts: LocalProduct[] = [
  {
    id: "p_aurora_headphones",
    name: "Aurora Wireless Headphones",
    slug: "aurora-wireless-headphones",
    description:
      "Over-ear noise-cancelling headphones with 40h battery life and aptX lossless audio.",
    price: 129.0,
    compareAtPrice: 159.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/6d28d9/ffffff?text=Aurora"],
    category: "Electronics",
    brand: "Openora Audio",
    seller: { id: "s_technest", storeName: "TechNest", slug: "technest", verified: true },
    rating: 4.7,
    reviewCount: 213,
    stock: 42,
    status: "APPROVED",
    createdAt: "2026-07-01T10:00:00Z",
    featured: true,
    tags: ["audio", "wireless", "bestseller"],
    variants: [
      { id: "v_aurora_black", name: "Black", optionValues: { Color: "Black" }, price: 129, sku: "AUR-BLK", stock: 20 },
      { id: "v_aurora_white", name: "White", optionValues: { Color: "White" }, price: 129, sku: "AUR-WHT", stock: 22 },
    ],
    reviews: [
      {
        id: "r1", author: "Ava M.", rating: 5, title: "Best ANC under $150",
        comment: "Battery lasts all week. Comfortable for long calls.",
        media: [], verified: true, helpfulVotes: 12, createdAt: "2026-07-10T10:00:00Z",
        sellerReply: "Thank you Ava! Glad you love them.",
      },
      {
        id: "r2", author: "Leo K.", rating: 4, title: "Great, slight clamp",
        comment: "Sound is fantastic. Earcups a bit tight at first.",
        media: ["https://placehold.co/200x200/6d28d9/ffffff?text=review"], verified: true,
        helpfulVotes: 4, createdAt: "2026-07-12T10:00:00Z",
      },
    ],
  },
  {
    id: "p_terra_bottle",
    name: "Terra Insulated Bottle 750ml",
    slug: "terra-insulated-bottle",
    description:
      "Double-walled stainless steel bottle that keeps drinks cold for 24h, hot for 12h.",
    price: 24.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/0ea5e9/ffffff?text=Terra"],
    category: "Home",
    brand: "Terra Goods",
    seller: { id: "s_terragoods", storeName: "Terra Goods", slug: "terragoods", verified: true },
    rating: 4.5,
    reviewCount: 88,
    stock: 120,
    status: "APPROVED",
    createdAt: "2026-07-05T10:00:00Z",
    featured: true,
    tags: ["home", "eco"],
    variants: [
      { id: "v_terra_blue", name: "Ocean Blue", optionValues: { Color: "Blue" }, price: 24, sku: "TER-BLU", stock: 60 },
      { id: "v_terra_green", name: "Forest Green", optionValues: { Color: "Green" }, price: 24, sku: "TER-GRN", stock: 60 },
    ],
  },
  {
    id: "p_lumen_lamp",
    name: "Lumen Desk Lamp",
    slug: "lumen-desk-lamp",
    description:
      "Dimmable LED desk lamp with USB-C charging port and 5 color temperatures.",
    price: 39.0,
    compareAtPrice: 49.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/f59e0b/000000?text=Lumen"],
    category: "Home",
    brand: "Lumen",
    seller: { id: "s_terragoods", storeName: "Terra Goods", slug: "terragoods", verified: true },
    rating: 4.3,
    reviewCount: 54,
    stock: 60,
    status: "APPROVED",
    createdAt: "2026-07-08T10:00:00Z",
    tags: ["home", "lighting"],
  },
  {
    id: "p_pixel_camera",
    name: "Pixel Pocket Camera",
    slug: "pixel-pocket-camera",
    description:
      "4K pocket camera with gimbal stabilization and a flip-out vlogging screen.",
    price: 289.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/10b981/ffffff?text=Pixel"],
    category: "Electronics",
    brand: "Pixel",
    seller: { id: "s_technest", storeName: "TechNest", slug: "technest", verified: true },
    rating: 4.8,
    reviewCount: 132,
    stock: 18,
    status: "APPROVED",
    createdAt: "2026-07-10T10:00:00Z",
    featured: true,
    tags: ["camera", "video"],
    subscription: { interval: "MONTHLY", price: 15 },
  },
  {
    id: "p_nova_sneaker",
    name: "Nova Running Sneakers",
    slug: "nova-running-sneakers",
    description:
      "Lightweight knit running shoes with responsive foam and a breathable mesh upper.",
    price: 79.0,
    compareAtPrice: 99.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/ef4444/ffffff?text=Nova"],
    category: "Fashion",
    brand: "Nova",
    seller: { id: "s_stride", storeName: "Stride Co", slug: "stride" },
    rating: 4.6,
    reviewCount: 301,
    stock: 75,
    status: "APPROVED",
    createdAt: "2026-07-12T10:00:00Z",
    tags: ["fashion", "shoes"],
    variants: [
      { id: "v_nova_42", name: "EU 42", optionValues: { Size: "42" }, price: 79, sku: "NOV-42", stock: 20 },
      { id: "v_nova_43", name: "EU 43", optionValues: { Size: "43" }, price: 79, sku: "NOV-43", stock: 25 },
      { id: "v_nova_44", name: "EU 44", optionValues: { Size: "44" }, price: 79, sku: "NOV-44", stock: 30 },
    ],
  },
  {
    id: "p_brew_kettle",
    name: "Brew Gooseneck Kettle",
    slug: "brew-gooseneck-kettle",
    description:
      "Precision pour-over kettle with variable temperature control and a 1L capacity.",
    price: 59.0,
    currency: "USD",
    images: ["https://placehold.co/600x600/8b5cf6/ffffff?text=Brew"],
    category: "Home",
    brand: "Brew",
    seller: { id: "s_stride", storeName: "Stride Co", slug: "stride" },
    rating: 4.4,
    reviewCount: 41,
    stock: 33,
    status: "APPROVED",
    createdAt: "2026-07-14T10:00:00Z",
    tags: ["home", "coffee"],
    bundle: ["p_lumen_lamp", "p_terra_bottle"],
  },
];

export const mockCategories = [
  "Electronics",
  "Home",
  "Fashion",
  "Beauty",
  "Sports",
];

export const mockBrands = [
  "Openora Audio",
  "Terra Goods",
  "Lumen",
  "Pixel",
  "Nova",
  "Brew",
];

export interface LocalCoupon {
  code: string;
  type: "PERCENTAGE" | "FLAT" | "BOGO" | "FREE_SHIPPING";
  value: number;
  scope: "GLOBAL" | "SELLER";
  sellerSlug?: string;
  minCartValue?: number;
  expiresAt?: string;
}

export const mockCoupons: LocalCoupon[] = [
  { code: "WELCOME10", type: "PERCENTAGE", value: 10, scope: "GLOBAL", minCartValue: 0 },
  { code: "SAVE20", type: "FLAT", value: 20, scope: "GLOBAL", minCartValue: 80 },
  { code: "FREESHIP", type: "FREE_SHIPPING", value: 0, scope: "GLOBAL" },
  { code: "TECHNEST15", type: "PERCENTAGE", value: 15, scope: "SELLER", sellerSlug: "technest" },
];

export interface LocalFlashSale {
  id: string;
  title: string;
  discountPct: number;
  productSlugs: string[];
  endsAt: string;
}

export const mockFlashSales: LocalFlashSale[] = [
  {
    id: "fs_1",
    title: "Weekend Electronics Blowout",
    discountPct: 25,
    productSlugs: ["aurora-wireless-headphones", "pixel-pocket-camera"],
    endsAt: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
  },
];

export function getProductBySlug(slug: string): LocalProduct | undefined {
  return mockProducts.find((p) => p.slug === slug);
}

export function getSellerBySlug(slug: string) {
  const product = mockProducts.find((p) => p.seller.slug === slug);
  return product?.seller;
}

export function getProductsBySeller(slug: string): LocalProduct[] {
  return mockProducts.filter((p) => p.seller.slug === slug);
}

export function getProductsByIds(ids: string[]): LocalProduct[] {
  return mockProducts.filter((p) => ids.includes(p.id));
}

// Applies a coupon to a subtotal, returning the discount amount.
export function applyCoupon(
  coupon: LocalCoupon,
  subtotal: number,
  sellerSlug?: string,
): number {
  if (coupon.minCartValue && subtotal < coupon.minCartValue) return 0;
  if (coupon.scope === "SELLER" && coupon.sellerSlug !== sellerSlug) return 0;
  if (coupon.type === "PERCENTAGE") return (subtotal * coupon.value) / 100;
  if (coupon.type === "FLAT") return Math.min(coupon.value, subtotal);
  return 0;
}
