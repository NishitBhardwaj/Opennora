# Opennora — Unified Social + Marketplace + Professional Ecosystem

Opennora is a unified digital ecosystem (Social, Marketplace, Business, Communities, Jobs, and Creator Studio) where every product shares **one account, one identity, and the same backend services**.

This folder contains the ecosystem split into **three sibling repositories**, each its own pnpm workspace. Shared code lives in ONE place (`backend/`) and is linked into the products via relative `file:` paths — no duplication.

```
Projects/
├── backend/      # Shared platform core: central API + @openora/* packages (single source of truth)
├── social/       # Social product (Next.js, port 3000)
└── Ecommece/     # Marketplace product (Next.js storefront + dashboards)
```

> 🔒 **Security note:** No secrets, API keys, or tokens are committed. `.env` files are git-ignored. The live GitHub PAT used for CI/deploys must live only in CI secrets, never in the repo.

---

## Repositories

| Repo | What it is | Key ports |
|------|-----------|-----------|
| `backend/` | NestJS API (`apps/api`) + shared packages (`packages/*`). Auth, Profile, Settings, Media, Search, Notifications, Social graph, Business/Marketplace references, and the whole Prisma schema for the ecosystem. | API `5000` |
| `social/` | The Social app (Next.js). Feed, stories/reels, messaging, profile, explore, business references, and the Phase 5 professional/community/jobs/creator UI. | `3000` |
| `Ecommece/` | The Marketplace (customer storefront, seller + admin dashboards, mobile scaffolds). | `3001`–`3003` |

---

## How they connect (no duplication)

Each product's `package.json` references shared packages like:

```jsonc
"@openora/ui": "file:../../../backend/packages/ui"
```

So `@openora/ui`, `@openora/auth`, `@openora/database`, etc. are edited once in `backend/packages` and immediately available everywhere.

The **backend is the single source of truth** for the database schema. The Marketplace keeps its own Prisma schema that mirrors the backend `Product`/`Seller` models via lightweight `ProductReference` / `StoreReference` snapshot tables — when a product is published in the Marketplace, Social ingests it through `POST /products/reference`.

---

## Phases delivered

| Phase | Scope | Status |
|-------|-------|--------|
| **1 — Foundation** | Auth, Profile/Settings/Sessions, Media, Search, Notifications; design system `@openora/ui`; Social app shell (login, profile, settings, app launcher, nav). | ✅ Done |
| **2 — Social MVP** | Posts, Follows, Likes, Comments, Bookmarks, Shares, Hashtags; full social schema + modules; feed, profile, explore, notifications, saved, hashtag pages. | ✅ Done |
| **3 — Engagement / Realtime** | Stories, Reels, Social Chat (WebSocket gateway + service), Highlights/Archive, Mentions, Activity, Presence. *(Schema + several modules written; chat UI wiring in progress.)* | 🟡 Partial |
| **4 — Marketplace & Business** | `ProductReference`/`StoreReference`, Business Profile/Pages, Company Pages, Product Tags, Collections, Review Shares, Business Analytics; Social business UI (shop buttons, store cards, business pages, collections, analytics). | ✅ Done |
| **5 — Communities, Jobs & Creator** | Professional Profile (resume/portfolio/skills/experience), Jobs + Applications + Companies (hiring), Communities, Groups, Forums, Events, Creator Studio + analytics. | ✅ Done |

### Phase 5 detail (latest)
- **Schema:** `ProfessionalProfile`, `Experience`, `Education`, `Skill`, `Certification`, `Language`, `Portfolio`, `Resume`; `Job`, `Application` (reuses Phase 4 `CompanyPage`); `Community`/`CommunityMember`/`CommunityPost`; `Group`/`GroupMember`/`GroupPost`; `Forum`/`ForumThread`/`ForumReply`; `Event`/`EventAttendee`; `CreatorAnalytics`.
- **Backend modules:** `professional`, `jobs` (+ `companies`), `communities` (communities + groups + forums + events), `creator`. All registered in `app.module.ts`.
- **Social UI:** `/professional`, `/jobs` (+detail/post/applications), `/communities`, `/groups`, `/forums` (+thread), `/events` (+detail), `/creator`. Sidebar, App Launcher, Profile tabs, and Search expanded (Jobs + Communities tabs).
- Docs: `backend/docs/PHASE5_COMMUNITIES_JOBS_CREATOR.md`.

---

## Tech stack

- **Backend:** NestJS 10, Prisma 6 + PostgreSQL, Socket.IO (realtime), pnpm workspaces, `@openora/*` shared packages.
- **Social:** Next.js 15 (App Router), React 19, Tailwind, Zustand, `@openora/ui`.
- **Marketplace:** Next.js storefront + seller/admin dashboards, shared `@openora/*` packages.
- **Design tokens:** Royal Blue `#2563EB`, Violet `#7C3AED`, Cyan `#06B6D4`, dark bg `#0B1120` (`@openora/ui/src/styles/theme.css`).

---

## Running locally

> Nothing is deployed. Everything runs on localhost until the core platform is stable.
> A PostgreSQL instance is required for live DB round-trips (currently unverified locally — builds/typechecks pass without it).

From each repo:

```bash
# 1. Backend
cd backend
pnpm install
pnpm --filter @openora/database run generate   # generate Prisma client
pnpm --filter @openora/api run dev              # API on :5000

# 2. Social
cd ../social/apps/social-web
pnpm install
pnpm dev                                        # on :3000

# 3. Marketplace
cd ../../Ecommece
pnpm install
pnpm dev                                        # on :3001
```

See `backend/docs/PHASE1_RUN.md` for the full local-run guide, `backend/docs/ARCHITECTURE.md` for architecture, and `backend/docs/DATABASE.md` for the data model.

---

## Repository docs

- `backend/docs/ARCHITECTURE.md` — repo strategy, backend architecture, ports, phase sequence
- `backend/docs/DATABASE.md` — universal user model + schema
- `backend/docs/PHASE1_PLAN.md` / `PHASE1_RUN.md` — Phase 1 plan & run guide
- `backend/docs/PHASE2_SOCIAL.md` — Phase 2 social layer
- `backend/docs/PHASE4_BUSINESS.md` — Phase 4 marketplace & business
- `backend/docs/PHASE5_COMMUNITIES_JOBS_CREATOR.md` — Phase 5 (this release)
