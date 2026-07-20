# backend — Opennora Platform Core

The single source of truth for the Opennora ecosystem: a NestJS 10 API (`apps/api`) plus shared `@openora/*` packages (`packages/*`) consumed by the Social and Marketplace products via `file:` links.

## What's inside
- **API (`apps/api`)** — auth, profiles, settings, media, search, notifications, social graph (posts/follows/likes/comments/bookmarks/shares/hashtags), realtime (Socket.IO), stories/reels, business & marketplace references, and Phase 5 professional/jobs/communities/creator modules.
- **Packages** — `database` (Prisma schema + client), `ui` (design system), `common`, `auth`, `config`, `types`, `utils`, `search`, `notifications`, `i18n`, `cache`, `ai`.

## Stack
NestJS 10 · Prisma 6 + PostgreSQL · Socket.IO · pnpm workspaces.

## Local dev
```bash
pnpm install
pnpm --filter @openora/database run generate
pnpm --filter @openora/api run dev     # http://localhost:5000
```

## Docs
See `docs/` — `ARCHITECTURE.md`, `DATABASE.md`, `PHASE1_PLAN.md`, `PHASE1_RUN.md`, `PHASE2_SOCIAL.md`, `PHASE4_BUSINESS.md`, `PHASE5_COMMUNITIES_JOBS_CREATOR.md`.

> No secrets committed. `.env` is git-ignored.
