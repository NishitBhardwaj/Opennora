# Opennora Phase 1 — Screen & API Map (Foundation Only)

Phase 1 builds the **platform core**. No posts/stories/reels/marketplace features.
Completion = a user can register, log in, stay authenticated, edit profile, switch
theme, open the App Launcher, see placeholder modules, and upload avatar/cover.

## Frontend (apps/social-web, port 3000)

### Screens
| Route            | Screen                | Notes |
|------------------|-----------------------|-------|
| `/login`         | Login                 | JWT login, remember me |
| `/register`      | Register              | create universal account |
| `/`              | Home (shell)          | placeholder feed empty-state |
| `/explore`       | Explore               | placeholder |
| `/profile`       | My Profile            | avatar, cover, bio, placeholder tabs |
| `/profile/[username]` | Public Profile   | reuse profile shell |
| `/settings`      | Settings hub          | tabs below |
| `/settings/profile`     | Edit profile    | bio, display name, links |
| `/settings/account`     | Account         | email, danger zone (placeholder) |
| `/settings/appearance`  | Appearance      | theme toggle |
| `/settings/privacy`     | Privacy         | placeholder |
| `/settings/notifications` | Notifications pref | placeholder |
| `/settings/security`    | Security        | 2FA structure (placeholder) |
| `/search`        | Search UI              | input + category tabs (placeholder results) |
| `/notifications` | Notification center    | sample data, categories |

### Shell components (every page)
- Top navigation: logo, search, App Launcher, notifications bell, messages (placeholder), theme toggle, avatar menu.
- Left sidebar: Home, Explore, Profile, Saved, Settings. (Marketplace/Jobs/etc. via App Launcher only.)
- App Launcher: Social, Marketplace, Jobs, Creator Studio, Business Hub, AI Assistant — each links to placeholder or existing app.

## Backend (apps/api, port 5000) — `/api/v1`

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/auth/register` | POST | create user + profile + settings |
| `/auth/login` | POST | JWT access + refresh |
| `/auth/refresh` | POST | rotate refresh token (UserSession) |
| `/auth/logout` | POST | revoke session |
| `/auth/me` | GET | current user + profile + settings |
| `/users/:username` | GET | public profile |
| `/profile` | GET/PUT | read/update own profile |
| `/profile/avatar` | POST | upload avatar (MediaAsset) |
| `/profile/cover` | POST | upload cover (MediaAsset) |
| `/settings` | GET/PUT | read/update settings |
| `/media/upload` | POST | generic upload → MediaAsset |
| `/notifications` | GET | list (sample/category) |
| `/notifications/:id/read` | POST | mark read |
| `/search?q=` | GET | UI-only stub returning empty/category buckets |

## State management domains (Zustand)
- `auth` — token, user, session
- `user` / `profile` — profile data
- `theme` — light/dark/system (persisted)
- `notifications` — list, unread count
- `appLauncher` — open/closed, module list

## Design system (`@openora/ui`) — build before pages
Button, Input, Card, Modal, Drawer, Avatar, Badge, Dropdown, Tabs, Toast, Tooltip,
Skeleton, Loader, Pagination, EmptyState, Alert, DataTable, Switch, ThemeToggle.

## Completion criteria (acceptance)
- [ ] Register a new account (creates User + Profile + Settings).
- [ ] Log in, stay authenticated via JWT + refresh.
- [ ] View + edit profile (display name, bio, links).
- [ ] Upload avatar + cover photo (MediaAsset + file saved to disk).
- [ ] Toggle Light/Dark/System theme, persisted.
- [ ] Open App Launcher, navigate to each module placeholder.
- [ ] Responsive shell (desktop/tablet/mobile).
- [ ] Settings, Notifications, Search interfaces open with sample data.
- [ ] Shared components reused across pages.
- [ ] Runs fully on localhost with documented setup.
