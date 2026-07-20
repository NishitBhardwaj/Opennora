# social — Opennora Social App

The Social product of the Opennora ecosystem, built with Next.js 15 (App Router). It consumes shared `@openora/*` packages from `../backend/packages` via `file:` links (no duplicated UI or logic).

## Features
- Feed, posts, comments, likes, bookmarks, shares, hashtags, explore, notifications, saved.
- Stories / Reels scaffolding and realtime-ready chat UI (Phase 3).
- Business references (shop buttons, store/business cards, collections, analytics) — Phase 4.
- Phase 5: Professional profile (resume/portfolio/skills), Jobs board + applications, Communities, Groups, Forums, Events, and Creator Studio.

## Stack
Next.js 15 · React 19 · Tailwind · Zustand · `@openora/ui`.

## Local dev
```bash
pnpm install
pnpm dev            # http://localhost:3000
```
Requires the backend API running on `:5000` (`NEXT_PUBLIC_API_BASE` can override).

> No secrets committed. `.env` is git-ignored.
