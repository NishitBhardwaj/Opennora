# Phase 5 — Communities, Jobs & Creator Ecosystem

Status: **Implemented (build-only)**. Backend modules + Social UI complete; typecheck + `nest build` (backend) and `next build` (social) pass. No live Postgres round-trip verified (no DB running locally).

## Overview
Phase 5 adds the collaboration + professional layer on top of Phases 1–4, reusing the single-source-of-truth backend schema and the frontend `file:` packages (`@openora/ui`, `@openora/common`, `@openora/types`).

Decisions (per user):
- Build all of Phase 5 in one pass.
- Extend the existing Phase 4 `CompanyPage` model for Jobs-side company pages (added `jobs`/`events` back-relations) instead of a duplicate company table.

## Schema additions (`packages/database/prisma/schema.prisma`)
- **Professional:** `ProfessionalProfile`, `Experience`, `Education`, `Skill`, `Certification`, `Language`, `Portfolio` (links `ProductReference`), `Resume` (shareable via `shareToken`).
- **Jobs:** `Job` (FK → `CompanyPage`), `Application` (unique `jobId+applicantId`). `CompanyPage` gained `jobs`/`events` back-relations.
- **Communities:** `Community`, `CommunityMember` (role/banned/muted), `CommunityPost` (up/down votes, flair, pin).
- **Groups:** `Group`, `GroupMember`, `GroupPost`.
- **Forums:** `Forum`, `ForumThread` (markdown + tags), `ForumReply`.
- **Events:** `Event` (online/in-person, links `Group`/`CompanyPage`), `EventAttendee` (GOING/INTERESTED/DECLINED).
- **Creator:** `CreatorAnalytics` (daily `metrics` JSON).
- Back-relations added on `User`, `MediaAsset` (Community/Group/Event covers), `ProductReference` (portfolios), `CompanyPage` (jobs/events).

## Backend modules (`apps/api/src/modules/`)
- **professional/** — profile upsert, experiences/educations/skills/certs/languages/portfolios/resumes CRUD with ownership guards; skill endorse; resume share-token retrieval.
- **jobs/** — `JobsController` + `CompaniesController` backed by `JobsService`/`CompaniesService`: job listing (filter by category/remote/q/companyId, cursor pagination), create/update/close/delete (owner-only), apply (upsert + status), recruiter application list, applicant status update, my applications. `CompaniesService` lists/gets company pages with jobs + events.
- **communities/** — `CommunitiesController` (community feed/posts/vote), `GroupsController`, `ForumsController`, `EventsController` backed by four services. Join/leave with private/in-person guards, membership role checks, create-post authorization.
- **creator/** — `CreatorController` recording + summarizing `CreatorAnalytics`.
- All four modules registered in `app.module.ts`.

Auth pattern: `@Auth()` + `@CurrentUser() user: JwtUser` (mirrors Phase 4). `prisma` from `@openora/database`, `Prisma.SortOrder` for ordering.

## Social web (`social/apps/social-web`)
### API clients (`src/lib/social.ts`)
Added `professionalApi`, `jobsApi`, `companiesApi`, `communitiesApi`, `groupsApi`, `forumsApi`, `eventsApi`, `creatorApi`.

### Types (`src/types/index.ts`)
Added `ProfessionalProfile`, `Experience`, `Education`, `Skill`, `Certification`, `Language`, `Portfolio`, `Resume`, `Job`, `Application`, `Community*`, `Group*`, `Forum*`, `Event*`, `EventAttendee`, `CreatorAnalyticsSummary`.

### Pages
- `/professional` — self profile editor: headline/about, experience, skills (endorse/remove), portfolio. View-only for others via `professionalApi.byUsername`.
- `/jobs`, `/jobs/[id]`, `/jobs/post`, `/jobs/applications` — job board, detail + apply, post a job (company picker), my applications.
- `/communities`, `/communities/[slug]` — directory + community feed (join/leave, post, vote).
- `/groups`, `/groups/[slug]` — groups directory + posts.
- `/forums`, `/forums/[slug]`, `/forums/[slug]/[id]` — forum threads + replies.
- `/events`, `/events/[id]` — event list (upcoming/all) + RSVP + attendees.
- `/creator` — Creator Studio analytics summary + record sample metrics.

### Navigation & search
- `sidebar.tsx`: added Jobs, Communities, Groups, Forums, Events, Creator links (reusing `BriefcaseIcon`, `UsersIcon`, `MessageIcon`, `ActivityIcon`).
- `store/appLauncher.ts`: Business Hub → `/business`, Communities → `/communities`.
- `profile-view.tsx`: added a "Professional" tab (self only) linking to `/professional`.
- `search/page.tsx`: added Jobs and Communities search tabs (query `jobsApi.list` / `communitiesApi.list`).

## Verified
- `node node_modules/typescript/bin/tsc --noEmit` — backend + social clean.
- `pnpm exec nest build` (backend) — clean.
- `pnpm exec next build` (social) — 33 routes build clean.
- `prisma generate` — Phase 5 models generated without relation errors.

## Not yet done / follow-ups
- Phase 3 realtime wiring to chat/messaging UI is still outstanding (separate effort; see prior state).
- No live DB migration run (no Postgres locally); apply `prisma migrate dev` once a database is wired.
- Notifications for Phase 5 events (job applied, community joined, event RSVP, forum reply) not yet emitted.
- Creator analytics are self-reported via `POST /creator/analytics`; real aggregation from posts/reels/stories is a follow-up.
