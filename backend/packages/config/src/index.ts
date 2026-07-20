export const APP = {
  name: "Openora",
  description: "Multi-vendor marketplace",
  version: "0.1.0",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export const API = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  timeoutMs: 15_000,
} as const;

export const STORAGE_KEYS = {
  auth: "openora.auth",
  cart: "openora.cart",
  wishlist: "openora.wishlist",
  theme: "openora.theme",
} as const;

export const MARKETPLACE = {
  defaultCurrency: "USD",
  sellerCommissionRate: 0.1,
  lowStockThreshold: 5,
  freeShippingThreshold: 50,
  defaultShippingFee: 5,
} as const;

export const FEATURES = {
  payments: {
    stripe: false,
    razorpay: false,
    cod: true,
    wallet: false,
  },
  notifications: {
    email: true,
    sms: false,
  },
} as const;
