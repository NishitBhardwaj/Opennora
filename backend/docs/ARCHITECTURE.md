# Opennora Ecosystem — Architecture & Phase Plan

> Single source of truth for how the Opennora ecosystem is structured, built, and grown.
> Read this before writing code. Phase 1 = platform core only. No posts, no marketplace
> features beyond the App Launcher entry point.

## 1. Guiding principle

One platform, many focused products. Authentication, the user identity, the design
system, notifications, media, and search are **built once** in shared packages and the
central API, then reused by every product (Social, Marketplace, Jobs, Creator Studio,
Business Hub, Admin).

We do **not** deploy anything until the core platform is stable. Everything runs on
localhost. No AWS / Azure / VPS / domain / Kubernetes yet.

## 2. Repository strategy (decided)

Three **sibling repositories** at the same level, each its own pnpm workspace. They are
NOT one giant monorepo, but they share code through **relative `file:` paths** — no
duplication, no copy-paste. The single source of truth for shared logic is `backend/`.

```
Projects/
├── backend/                 # Shared platform core (its own pnpm workspace)
│   ├── apps/
│   │   └── api/             # Central NestJS backend (ALL domain modules) — port 5000
│   ├── packages/            # @openora/* shared packages (ONE source of truth)
│   │   ├── database/        # Prisma schema + client (whole ecosystem)
│   │   ├── auth/            # JWT sign/verify + password hashing
│   │   ├── ui/              # Shared design system (components, theme, Tailwind preset)
│   │   ├── types/ config/ utils/ common/ notifications/ ai/ search/ cache/ i18n/
│   ├── docker/              # postgres + redis + (es/minio) compose — local only
│   └── docs/                # architecture, database, phase plans
│
├── social/                  # Social product (its own pnpm workspace) — port 3000
│   └── apps/
│       └── social-web/      # Next.js Social app
│       # depends on @openora/ui, @openora/common, etc. via file:../../../backend/packages/*
│
└── Ecommece/                # Marketplace product (its own pnpm workspace)
    └── apps/
        ├── customer-web/    # storefront — port 3001
        ├── seller-dashboard/# — port 3002
        ├── admin-dashboard/ # — port 3003
        └── mobile-*/        # Expo scaffolds
        # same: depends on @openora/* via file:../../../backend/packages/*
```

**Why sibling repos + path links (not one monorepo)?** Each product (Social, Marketplace)
owns its own repo, history, and deploy pipeline — like real startups split by domain.
But the shared services (auth, UI, types, database) live ONCE in `backend/packages` and
are linked into every product via relative `file:` paths, so a change in `@openora/ui`
propagates everywhere. No duplication, clean separation.

> Note: the shared packages declare their internal deps as `file:../<pkg>` (not
> `workspace:*`) specifically so they resolve correctly whether consumed from the
> `backend/`, `social/`, or `Ecommece/` workspace.

## 3. Backend architecture (central API)

One NestJS app (`apps/api`, port 5000). Modules are isolated and independently testable:

```
authentication/   users/   profiles/   media/   notifications/
search/           settings/   social/ (later)   marketplace/ (existing)
chat/ (later)     jobs/ (later)   ai/ (later)   admin/   common/
database/  config/  middlewares/  guards/  interceptors/  utils/
```

API versioning from day one: `/api/v1/auth`, `/api/v1/users`, `/api/v1/profile`,
`/api/v1/settings`, `/api/v1/media`, `/api/v1/notifications`, `/api/v1/search`.

## 4. Local ports

| App              | Port |
|------------------|------|
| API (NestJS)     | 5000 |
| Social Web       | 3000 |
| Customer Web     | 3001 |
| Seller Dashboard | 3002 |
| Admin Dashboard  | 3003 |

(Future mobile / gateway ports assigned later.)

## 5. Databases (all local)

- PostgreSQL — core relational (users, profiles, orders, etc.)
- MongoDB — feeds, chats, flexible content (later phases)
- Redis — cache, sessions, queues, rate limiting

Run via `docker/compose` locally. No managed cloud.

## 6. Universal user model

One `User` row works across Social, Marketplace, Jobs, Creator Studio, Business Hub.
The `User` already exists in the schema with roles (CUSTOMER/SELLER/ADMIN/STAFF).
Phase 1 extends it with a `Profile` (bio, avatar, cover, username, displayName,
verified) and `UserSession` / `UserSettings`. No duplicate accounts, ever.

## 7. Media

One storage root in the API: `media/avatars`, `media/covers`, `media/posts`,
`media/stories`, `media/videos`, `media/products`, `media/chat`, `media/documents`.
Local disk for Phase 1; swap to S3-compatible later without changing call sites.

## 8. Theme & design language

Dark-first. Tokens defined as CSS variables; consumed by `@openora/ui` Tailwind preset.
Palette, typography (Inter / JetBrains Mono / Lucide), 8px grid, 12–16px radii,
glassmorphism where appropriate. See `docs/DESIGN_SYSTEM.md`.

## 9. Phase sequence

```
Phase 0 Planning        ← this doc set
Phase 1 Foundation        (platform core: auth, profile, shell, design system)
Phase 2 Social Platform   (posts, stories, reels, feed, search, messaging)
Phase 3 Marketplace Int.  (product tagging from social → marketplace)
Phase 4 Creator Studio
Phase 5 Business Hub
Phase 6 Jobs
Phase 7 AI
Deploy (only after core is stable)
```

## 10. Git strategy

Feature branches + PRs, even solo. Examples: `feature/authentication`,
`feature/design-system`, `feature/social-shell`, `feature/profile`.
Never commit half-finished work to `main`.

## 11. Coding standards

- TypeScript only (strict).
- ESLint + Prettier (already configured).
- Modular: one folder per feature/domain.
- Strong typing end-to-end; share types via `@openora/types`.
- Reusable components only from `@openora/ui`.
- Responsive + accessible by default.
- Unit tests for core logic (auth, user service, components render).
