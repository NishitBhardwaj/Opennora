# Openora — Phase 4: Amazon-Level Ecosystem

The long-term vision: a full commerce ecosystem, not just a storefront.
Everything is **scaffolded and runnable locally with zero infrastructure** —
external integrations (delivery partners, payment rails, plugin runtimes) are
modeled as data + API endpoints with deterministic stubs.

## New API modules (apps/api)

- `logistics` — fulfillment centers (FBA-style), delivery partners, inventory
  sync (multi-channel), fulfillment orders (pick → pack → ship).
- `commerce` — auctions (create/bid/settle), wholesale/B2B listings (MOQ +
  tier pricing), digital products (license/file/access), gift cards,
  membership plans (Prime-style) + subscribe.
- `platform` — developer API keys (hashed, scoped), plugin marketplace
  (publish/install), analytics metrics store, vendor API tokens (seller-scoped).

## Frontend (apps/customer-web)

- `membership` page — subscribe to a Prime-style plan (localStorage).
- `gift-cards` page — buy + redeem gift cards (localStorage).
- Header nav links to both.

## Data model additions (packages/database)

Logistics: `FulfillmentCenter`, `InventorySync`, `DeliveryPartner`,
`FulfillmentOrder`.
Commerce: `Auction`, `AuctionBid`, `WholesaleListing`, `DigitalProduct`,
`GiftCard`, `MembershipPlan`, `Membership`.
Platform: `DeveloperApiKey`, `Plugin`, `PluginInstall`, `AnalyticsMetric`,
`VendorApiToken`.

## Notes / TODO (production hardening)

- **Fulfillment**: real FBA needs warehouse→order routing + carrier webhooks.
- **Auctions**: add a scheduler to flip SCHEDULED→LIVE→ENDED and settle winner.
- **Digital products**: enforce download limits + license delivery via email.
- **Gift cards**: redeem against wallet/orders; balance decrement on use.
- **Membership**: billing via payment provider; free-shipping applied at checkout.
- **Developer API**: authenticate requests by `keyHash` (look up DeveloperApiKey);
  enforce `scopes`. Vendor tokens similarly gate seller endpoints.
- **Plugins**: a real marketplace needs a sandboxed runtime / webhook dispatcher.
- **Analytics**: aggregate `AnalyticsMetric` into dashboards (seller + platform).

See [`docs/PHASE3.md`](docs/PHASE3.md) for the enterprise-scale foundation this
builds on.
