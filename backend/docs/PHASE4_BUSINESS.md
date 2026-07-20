# Phase 4 — Marketplace & Business Ecosystem

Status: **Implemented (code-complete, typechecks + builds).** Build-only — no live DB
round-trip (no Postgres available locally), consistent with Phases 2–3.

## Integration approach (decided with user)
Social references Marketplace data via **lightweight reference snapshots** stored in the
Social backend (`ProductReference`, `StoreReference`). Products/stores remain the source of
truth in Marketplace (`Product`, `Seller`). Clicking a product opens Marketplace in a new tab
(`http://localhost:3001/product/:id`) so purchasing always happens there. This satisfies
"no duplicated product data" + "clean separation of responsibilities."

> Note: the `Ecommece/` workspace in this repo has **no committed Prisma schema** (only a
> generated client in node_modules), so the `Product`/`Seller` models used here are the ones
> already present in `backend/packages/database/schema.prisma` (the backend IS the
> marketplace source of truth). The `ProductReference.upsert` endpoint is the seam where a
> real Marketplace→Social sync would populate snapshots.

## Schema additions (`packages/database/prisma/schema.prisma`)
- `ProductReference` (productId unique, name, slug, price, currency, imageUrl, sellerId,
  sellerName, rating, reviewCount)
- `StoreReference` (sellerId unique, storeName, slug, logo/banner, about, followerCount)
- `StoreFollower` (userId + sellerId unique)
- `BusinessProfile` (userId unique, accountType PERSONAL|CREATOR|BUSINESS|ORGANIZATION,
  sellerId?, verifiedStatus UNVERIFIED|PENDING|VERIFIED|PREMIUM)
- `BusinessPage`, `CompanyPage`
- `ProductTag` (links ProductReference to Post/Reel/Story with normalized x/y tap position)
- `Collection` + `CollectionProduct`
- `ReviewShare` (review → social)
- `BusinessAnalytics` (daily metrics JSON)
- Back-relations added on `User`, `Seller`, `Product`, `MediaAsset`, `Post`, `Reel`, `Story`.

## Backend modules (`apps/api/src/modules/`)
| Module | Routes | Purpose |
| ------ | ------ | ------- |
| `business` | `GET/PUT /business/me`, `GET /business/profile/:username`, `POST /business/me/verify`, `GET /business/me/pages`, `POST/PUT/DELETE /business/pages`, `POST /business/company-pages` | Profiles, pages, company pages, account types, verification |
| `seller` (in business module) | `GET /seller/:sellerId/business`, `GET /seller/:sellerId/store` | Seller→business/store lookup |
| `stores` | `POST/DELETE /stores/:sellerId/follow`, `GET /stores/:sellerId/status`, `GET /stores/:sellerId/followers`, `GET /stores/slug/:slug` | Store follows + store profile |
| `product-tags` | `POST /products/reference`, `GET /products/:id/preview`, `POST /products/tag`, `GET /products/:kind/:id/tags`, `DELETE /products/tag/:id` | Product snapshot + tagging |
| `product-collections` | `GET/POST /product-collections`, `POST/DELETE /product-collections/:id/products/...` | Collections CRUD + products |
| `reviews-share` | `POST /reviews/share`, `GET /reviews/product/:productRefId` | Review→social sharing |
| `business-analytics` | `POST /business-analytics`, `GET /business-analytics/summary` | Basic analytics |

`StoresService.follow` and `ReviewsShareService.share` emit `STORE_FOLLOW` / `PRODUCT_REVIEW`
notifications (via `NotificationsModule`). All registered in `app.module.ts`.

## Social UI (`social/apps/social-web`)
- `lib/social.ts` — API clients: `businessApi`, `storesApi`, `productsApi`,
  `collectionsApi`, `reviewsApi`, `businessAnalyticsApi`.
- `types/index.ts` — `ProductReference`, `ProductTag`, `StoreReference`,
  `BusinessProfile`, `BusinessPage`, `CompanyPage`, `Collection`, `AnalyticsSummary`.
- `components/business/`: `product.tsx` (ProductPreview, ShopButton, ProductTagOverlay,
  openMarketplace), `store-card.tsx` (StoreCard, FollowStoreButton), `business-card.tsx`
  (BusinessCard, SellerBadge), `collection-grid.tsx`, `analytics-summary.tsx`.
- New icons in `@openora/ui`: `StoreIcon`, `ShoppingBagIcon`, `TagIcon`, `BriefcaseIcon`.
- Pages: `/business` + `/business/[username]` (profile, pages, collections, analytics,
  verification), `/store/[slug]` (store header, followers, products), `/collections`
  (CollectionGrid).
- `PostCard` now renders tagged products (`productTags`) via `ProductPreview`.
- Search page adds **Businesses** + **Products** tabs that redirect to Marketplace search
  (Social does not own that data).
- Sidebar adds **Business** and **Collections** nav items.

## Verification
- `pnpm --filter @openora/api build` — OK
- `pnpm --filter social-web build` — OK (17 routes, incl. /business, /store/[slug], /collections)
- Typecheck clean for both.

## Out of scope (deferred to Phase 5, per spec)
Creator monetization, live shopping, ads, jobs platform, communities, AI recommendations/
moderation, wallet/payments beyond Marketplace.

## Seam for real Marketplace sync
To go live, populate `ProductReference` from Marketplace product events (the
`POST /products/reference` endpoint already accepts the snapshot shape), and replace
`openMarketplace()`'s hardcoded localhost link with the configured Marketplace base URL.
