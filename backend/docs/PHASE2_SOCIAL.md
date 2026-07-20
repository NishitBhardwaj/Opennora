# Phase 2 — Core Social MVP

Status: **Implemented (code-complete, typechecks + builds).** Not yet run end-to-end
against a live database (no Postgres available locally). Endpoints and UI are wired and
verified to compile.

## Scope delivered

### Backend (`backend/apps/api`)
New NestJS modules under `src/modules/`, all registered in `app.module.ts`:

| Module | Routes | Notes |
| ------ | ------ | ----- |
| `posts` | `POST /posts`, `GET /posts/feed`, `GET /posts/explore`, `GET /posts/user/:username`, `GET /posts/:id`, `PATCH /posts/:id`, `DELETE /posts/:id` | Hashtag extraction, pagination via cursor. |
| `follows` | `POST/DELETE /follows/:username`, `GET /follows/:username/status`, `GET /follows/:username/:kind` (followers\|following), `GET /follows/suggested/for-you` | Emits `FOLLOW` notification. |
| `likes` | `POST/DELETE /likes/post/:postId`, `GET /likes/post/:postId/status` | Increments `Post.likeCount`, emits `LIKE`. |
| `comments` | `GET/POST /comments/post/:postId`, `PUT/DELETE /comments/:id`, `POST/DELETE /comments/:id/like` | Nested replies, `COMMENT` + `REPLY` notifications, like-count maintained. |
| `bookmarks` | `GET /bookmarks`, `POST/DELETE /bookmarks/post/:postId`, `GET /bookmarks/post/:postId/status` | Cursor pagination. |
| `shares` | `POST /shares/post/:postId?platform=` | Increments `Post.shareCount`, emits `SHARE`. |
| `hashtags` | `GET /hashtags/trending`, `GET /hashtags/:tag/posts` | Cursor pagination. |
| `search` | `GET /search?q=&scope=` (all\|users\|posts\|hashtags) | DB-backed (replaces Phase 1 stub). |
| `notifications` | controller refactor to use `NotificationsService` (mark-read, mark-all-read, delete, seed) | Kept preferences + send endpoints. |

All social-mutation modules import `NotificationsModule` and call
`NotificationsService.notify(...)` for follow / like / comment / reply / share events.

### Schema (`packages/database/prisma/schema.prisma`)
Phase 2 models appended: `Follow`, `Post`, `PostMedia`, `Like`, `Comment`,
`CommentLike`, `SavedPost`, `Share`, `Hashtag`, `PostHashtag`, `Mention`, plus User
back-relations. Follow relations are named `SocialFollower` / `SocialFollowing` to avoid
clashing with the Phase 1 `Follower` (seller) model.

### Social web (`social/apps/social-web`)
- `lib/social.ts` — typed API client for every Phase 2 endpoint.
- `lib/format.ts` — `timeAgo`, `parseHashtags`, `linkify` (hashtags + @mentions).
- Components (`components/social/`): `PostComposer`, `PostCard` (like/save/share/
  comment toggle), `CommentThread` (nested replies, like, delete), `FollowButton`,
  `Feed` (cursor pagination), `ProfileView` (tabs: Posts/Media/Saved/About/Activity).
- UI package gained icons: `Heart`, `HeartFilled`, `Comment`, `Share`, `MoreHorizontal`,
  `Image`, `Send`, `Plus`, `Trash`, `Verified`, `Users`, `UserPlus`, `Activity`.
- Pages: Home (feed + composer + suggestions), Explore (trending posts/tags/people),
  Search (users/posts/tags), Notifications (mark read / mark all / delete / seed),
  Saved, Profile (`/profile` edit + view, `/profile/[username]` view,
  `/profile/[username]/followers`, `/hashtag/[tag]`). Sidebar gained Notifications.

## Verification
- `pnpm --filter @openora/api build` — OK
- `pnpm --filter social-web build` — OK (13 routes)
- Typecheck clean for both.

## Not yet done / next
- Run against a live Postgres to validate round-trips (db currently unavailable locally).
- Real-time notifications (WebSocket) — currently poll-based via `/notifications`.
- Post media upload flow in composer (UI button present, upload not yet wired to `media`).
- Mention notifications (schema present, service hook pending).
- Feed ranking / algorithmic explore.
