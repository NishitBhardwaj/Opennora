# Openora Data Model

Key entities and relationships (see `packages/database/prisma/schema.prisma`).

## Auth & Users
- `User` — one account, one `role` (CUSTOMER | SELLER | ADMIN | STAFF).
- A user may own a `Seller` (store) and/or a `Customer` profile.

## Multi-vendor commerce
- `Seller` — storefront, commission rate, verification status.
- `Product` belongs to a `Seller`, optional `Category` + `Brand`.
- `ProductVariant` — color/size/options with own SKU + price.
- `Inventory` — quantity per product/variant per `Warehouse` (multi-warehouse).

## Orders (the multi-seller core)
- `Order` — one checkout session from one `Customer`.
- Each `Order` splits into many `SellerOrder` (one per seller) with its own
  status, commission, and `OrderItem`s.
- `Payment` + `Payout` track gateway capture and seller earnings.

## Supporting
- `Cart` / `CartItem`, `Wishlist`, `Coupon`, `Review`, `Wallet`,
  `Notification`, `SupportTicket` / `Message`, `AnalyticsEvent`.

## Reserved inventory
On checkout, `Inventory.reserved` is incremented so available stock reflects
open orders.
