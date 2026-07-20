# Openora — Phase 3: Enterprise Scale

Phase 3 extends the marketplace with enterprise-grade capabilities. All features
are **scaffolded and runnable locally with zero infrastructure** — external
services degrade gracefully to in-memory / mock implementations.

## New workspace packages

| Package | Purpose |
| --- | --- |
| `@openora/ai` | Pluggable AI provider. `MockAiProvider` (default) + `OpenAiProvider` (OpenAI-compatible). Features: product description, image enhancement, shopping assistant, fraud scoring, recommendations. |
| `@openora/search` | Search adapter over Elasticsearch/OpenSearch with an in-memory fallback. Index/search products with filters. |
| `@openora/cache` | Redis cache adapter with in-memory fallback. `remember()` pattern for cached reads. |
| `@openora/i18n` | Locales, currencies (FX rates), and country tax tables. Used by web + mobile. |

## API modules (apps/api)

- `ai` — `POST /ai/describe`, `/ai/enhance-image`, `/ai/assistant`, `/ai/fraud-check`, `/ai/recommend`
- `search` — `POST /search/products/index`, `GET /search/products`, `GET /search/suggest/:q`; `cdn` controller for asset optimization metadata
- `marketing` — affiliate program, referral codes, loyalty tiers, email/push/SMS campaigns
- `communication` — customer↔seller chat (`/chat`), support tickets (`/support`)
- `i18n` — locales, currencies, taxes, user prefs, translations

## Frontend (apps/customer-web)

- AI shopping assistant widget (floating, localStorage mock)
- Locale / currency / country switcher in header
- Multi-currency product pricing (prices converted via `@openora/i18n`)
- Personalized recommendation rail on home

## Mobile (apps/mobile-*) — Expo scaffolds

`mobile-customer`, `mobile-seller`, `mobile-admin` are React Native (Expo)
app shells sharing `@openora/ui` and `@openora/i18n`. They are **excluded from
the web build pipeline** (`pnpm-workspace.yaml`) and not installed by default.
To work on them: `cd apps/mobile-customer && pnpm install && pnpm start`.

## Infrastructure (docker/)

`docker-compose.yml` adds:
- `redis` (caching) — already present
- `elasticsearch` (search) — `@openora/search` connects via `SEARCH_URL`
- `minio` (object storage / CDN origin) — push image assets here

Set `REDIS_URL`, `SEARCH_URL`, `CDN_BASE_URL` in `.env` to enable; unset = fallback.

## Running

```bash
pnpm install
pnpm --filter @openora/database run generate   # generate Prisma client
pnpm turbo run typecheck build lint
pnpm --filter @openora/api dev                  # API on :4000 (Swagger /docs)
pnpm --filter @openora/customer-web dev         # storefront on :3000
```

## Notes / TODO

- Real AI requires `AI_PROVIDER=openai` + `OPENAI_API_KEY`.
- Image enhancement is a passthrough stub — wire to a vision/image service.
- Live chat uses REST endpoints; swap to WebSockets/SSE for real-time.
- Mobile apps need `expo install` and native toolchains to build.
