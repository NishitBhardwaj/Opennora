# Ecommece — Opennora Marketplace

The Marketplace product of the Opennora ecosystem: a multi-vendor Next.js storefront plus seller and admin dashboards. It consumes shared `@openora/*` packages from `../backend/packages` via `file:` links.

## Relationship to the backend
The Marketplace owns the canonical `Product` / `Seller` data. The backend ingests a lightweight snapshot through `ProductReference` / `StoreReference` so the Social app can show shop buttons, product previews, and store cards without duplicating the catalog. (The Marketplace's own Prisma schema is not committed here; the generated client lives in `node_modules`.)

## Stack
Next.js · React · Tailwind · shared `@openora/*` packages.

## Local dev
```bash
pnpm install
pnpm dev            # http://localhost:3001 (storefront)
```

> No secrets committed. Only `.env.example` is tracked; real `.env` files are git-ignored.
