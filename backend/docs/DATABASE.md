# Opennora — Database Design (Universal Core)

Single Prisma schema in `packages/database/prisma/schema.prisma` covers the whole
ecosystem. This document describes the **platform-core** additions for Phase 1 and how
they connect to the existing marketplace models.

## Existing (reused, do not rebuild)

- `User` — id, email, passwordHash, phone, fullName, avatarUrl, role, verification flags.
  This is the universal identity. Social/Marketplace/Jobs all reference this one row.
- `Follower` — seller follow (social primitive already present).
- `Notification` — in-app notifications (extend with categories in Phase 1).
- `Wallet`, `NotificationPreference` — shared services.

## Phase 1 additions

### Profile (universal, one per user)
```prisma
model Profile {
  id           String   @id @default(cuid())
  userId       String   @unique
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  username     String   @unique
  displayName  String
  bio          String?
  avatarUrl    String?
  coverUrl     String?
  verified     Boolean  @default(false)
  location     String?
  website      String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  @@index([username])
}
```

### UserSession (refresh tokens, device tracking)
```prisma
model UserSession {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  refreshTokenHash String
  device       String?  // iPhone 15, Windows Chrome, ...
  ip           String?
  lastActiveAt DateTime @default(now())
  expiresAt    DateTime
  createdAt    DateTime @default(now())
  @@index([userId])
}
```

### UserSettings (theme, language, privacy, notifications)
```prisma
model UserSettings {
  id        String   @id @default(cuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  theme     String   @default("dark")   // dark | light | system
  language  String   @default("en")
  privacy   Json     @default("{}")     // { profileVisibility, showActivity }
  notifications Json  @default("{}")    // channel preferences
  updatedAt DateTime @updatedAt
}
```

### MediaAsset (one table for every upload across the ecosystem)
```prisma
model MediaAsset {
  id        String   @id @default(cuid())
  ownerId   String   // User or Seller id
  ownerType String   // USER | SELLER
  kind      String   // avatar | cover | post | story | video | product | chat | document
  url       String
  mimeType  String?
  sizeBytes Int?
  width     Int?
  height    Int?
  createdAt DateTime @default(now())
  @@index([ownerId, kind])
}
```

### Notification (extend existing)
Add fields to existing `Notification`: `category` (SYSTEM | SOCIAL | MARKETPLACE | JOBS),
`actionUrl String?`, `actorId String?`. Keep `read`, `type`, `data`.

## Naming conventions

- All ids `cuid()`.
- Timestamps: `createdAt` / `updatedAt`.
- Enums for fixed sets (Role, theme handled as string for flexibility).
- Indexes on every foreign key + common query columns.

## Growth path (later phases, not built now)

- Social: Post, Comment, Like, Story, Reel, Follow (user), Group, Community.
- Chat: Conversation, ChatMessage (support chat already exists; universal chat later).
- Jobs: JobPost, Application, Company.
- AI: AiLog, Recommendation (already present).

All reference the same `User`/`Profile`. No new identity tables.
