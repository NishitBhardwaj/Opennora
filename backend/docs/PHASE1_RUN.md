# Opennora — Phase 1 Local Run Guide (Foundation & Platform Core)

This guide runs the **Phase 1 foundation** of the Opennora ecosystem entirely on
localhost. No cloud. No deploy. Everything is local.

The ecosystem is split into three sibling repos (see `docs/ARCHITECTURE.md`):

- `backend/` — shared API + `@openora/*` packages (single source of truth)
- `social/` — the Social product
- `Ecommece/` — the Marketplace product

They share code via relative `file:` paths; nothing is duplicated.

## What runs in Phase 1

| Service            | Repo / Path | Port | Purpose |
|--------------------|------------|------|---------|
| API | `backend/apps/api` | 5000 | Central NestJS backend (auth, profile, settings, media, search, notifications) |
| Social Web | `social/apps/social-web` | 3000 | Social product shell (login, profile, settings, app launcher, shell) |
| Marketplace | `Ecommece/apps/customer-web` | 3001 | Existing storefront |
| Seller | `Ecommece/apps/seller-dashboard` | 3002 | Existing |
| Admin | `Ecommece/apps/admin-dashboard` | 3003 | Existing |

## 1. Prerequisites

- Node 20+ (Node 24 works)
- pnpm 9.15.0 (install once: `npm i -g pnpm@9.15.0`)
- Docker Desktop (for Postgres/Redis) — or a local Postgres 16

## 2. Install (all three repos)

Each repo is independent — install in each:

```bash
cd backend   && pnpm install && pnpm db:generate
cd ../social && pnpm install
cd ../Ecommece && pnpm install
```

> The `backend/packages/*` are linked into `social` and `Ecommece` via
> `file:../../../backend/packages/<pkg>` in each app's package.json — no copies.

## 3. Start databases (local only)

From the `backend/` repo:

```bash
docker compose -f docker/docker-compose.yml up -d postgres redis
pnpm db:migrate       # apply schema (creates User, Profile, UserSession, UserSettings, MediaAsset, ...)
```

> If you don't have Docker, point `DATABASE_URL` in `backend/apps/api/.env` at any
> Postgres 16 instance and run `pnpm db:migrate`.

## 4. Run the platform

Two terminals:

```bash
# Terminal A — backend (from backend/)
cd backend && pnpm --filter @openora/api dev
# → http://localhost:5000/docs  (Swagger)

# Terminal B — social app (from social/)
cd social && pnpm --filter @openora/social-web dev
# → http://localhost:3000
```

## 5. Try Phase 1

1. Open http://localhost:3000 → redirected to `/login`.
2. Register a new account (`/register`). This creates a universal `User` + `Profile` + `UserSettings`.
3. You land on the app shell: top nav + sidebar + App Launcher.
4. Open the **App Launcher** (grid icon) → see all ecosystem modules.
5. Go to **Profile** → upload avatar + cover, edit bio, save.
6. **Settings → Appearance** → switch Light / Dark / System (persisted).
7. **Notifications** → click "Load sample data" to see category-grouped notifications.
8. **Search** → interface with category tabs (real indexing later).

## 6. API (v1)

- `POST /api/v1/auth/register` · `/auth/login` · `/auth/refresh` · `/auth/logout`
- `GET  /api/v1/users/me` · `/users/:username`
- `GET/PUT /api/v1/profile`
- `GET/PUT /api/v1/settings`
- `POST /api/v1/media/upload/:kind` (avatar|cover|post|…)
- `GET  /api/v1/notifications` · `PATCH /api/v1/notifications/:id/read` · `POST /api/v1/notifications/seed`
- `GET  /api/v1/search` · `/search/categories`

## 7. Docs

- `docs/ARCHITECTURE.md` — repo strategy, backend architecture, ports, phases
- `docs/DATABASE.md` — universal user model + Phase 1 schema
- `docs/PHASE1_PLAN.md` — screen/API map + completion criteria

## Notes

- Uploaded media is stored on local disk under `apps/api/media/` and served at
  `http://localhost:5000/media/...`. Swap to S3/MinIO later without code changes.
- Refresh tokens are hashed (`sha256`) and stored in `UserSession` so logout can
  revoke them.
- Nothing is deployed. Everything stays local until the core platform is stable.
