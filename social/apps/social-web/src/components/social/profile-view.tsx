"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Avatar,
  Button,
  Card,
  CardContent,
  Badge,
  Skeleton,
  Tabs,
  VerifiedIcon,
} from "@openora/ui";
import { GridIcon, BookmarkIcon, UsersIcon, InfoIcon, ActivityIcon } from "@openora/ui";
import type { Profile, Post } from "@/types";
import { Feed } from "@/components/social/feed";
import { FollowButton } from "@/components/social/follow-button";
import { postsApi, followsApi } from "@/lib/social";
import { useAuthStore } from "@/store/auth";

export function ProfileView({
  profile,
  loading,
  isSelf,
}: {
  profile: Profile | null;
  loading: boolean;
  isSelf: boolean;
}) {
  const { user } = useAuthStore();
  const [tab, setTab] = useState("posts");
  const [counts, setCounts] = useState<{ followers: number; following: number } | null>(null);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    if (!profile) return;
    followsApi.list(profile.username, "followers").then(() => {}).catch(() => {});
    // fetch counts via follow status + suggested not available; use direct endpoints
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    setFollowing(false);
    if (!isSelf) {
      followsApi.status(profile.username).then((r) => setFollowing(r.following)).catch(() => {});
    }
    fetchCounts(profile.username);
  }, [profile, isSelf]);

  async function fetchCounts(username: string) {
    try {
      const [followers, following] = await Promise.all([
        followsApi.list(username, "followers"),
        followsApi.list(username, "following"),
      ]);
      setCounts({ followers: followers.length, following: following.length });
    } catch {
      setCounts(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-24 w-24 -mt-12 rounded-full" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">This profile doesn’t exist.</CardContent>
        </Card>
      </div>
    );
  }

  const tabs = [
    { key: "posts", label: "Posts", icon: <GridIcon className="h-4 w-4" /> },
    { key: "media", label: "Media", icon: <GridIcon className="h-4 w-4" /> },
    ...(isSelf ? [{ key: "saved", label: "Saved", icon: <BookmarkIcon className="h-4 w-4" /> }] : []),
    { key: "about", label: "About", icon: <InfoIcon className="h-4 w-4" /> },
    { key: "activity", label: "Activity", icon: <ActivityIcon className="h-4 w-4" /> },
    ...(isSelf ? [{ key: "professional", label: "Professional", icon: <ActivityIcon className="h-4 w-4" /> }] : []),
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div
          className="h-40 bg-gradient-to-r from-primary/40 via-secondary/30 to-accent/30"
          style={profile.coverUrl ? { backgroundImage: `url(${profile.coverUrl})`, backgroundSize: "cover" } : undefined}
        />
        <div className="px-6 pb-6">
          <div className="-mt-12 mb-3">
            <Avatar src={profile.avatarUrl ?? undefined} alt={profile.displayName} fallback={profile.displayName} size="xl" className="ring-4 ring-card" />
          </div>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{profile.displayName}</h1>
                {profile.verified && <VerifiedIcon className="h-4 w-4 text-primary" />}
                {profile.verified && <Badge variant="primary">Verified</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">@{profile.username}</p>
              {counts && (
                <div className="mt-2 flex gap-4 text-sm">
                  <Link href={`/profile/${profile.username}/followers`} className="hover:underline">
                    <span className="font-semibold">{counts.following}</span> <span className="text-muted-foreground">Following</span>
                  </Link>
                  <Link href={`/profile/${profile.username}/followers`} className="hover:underline">
                    <span className="font-semibold">{counts.followers}</span> <span className="text-muted-foreground">Followers</span>
                  </Link>
                </div>
              )}
            </div>
            {isSelf ? (
              <Link href="/settings">
                <Button variant="outline">Edit profile</Button>
              </Link>
            ) : (
              <FollowButton username={profile.username} initialFollowing={following} />
            )}
          </div>
          {profile.bio && <p className="mt-3 text-sm">{profile.bio}</p>}
          <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
            {profile.location && <span>📍 {profile.location}</span>}
            {profile.website && (
              <a href={profile.website} className="text-primary hover:underline">
                {profile.website}
              </a>
            )}
          </div>
        </div>
      </div>

      <Tabs items={tabs} value={tab} onValueChange={setTab} />

      <div>
        {tab === "posts" && (
          <Feed fetcher={(c) => postsApi.byUser(profile.username, c)} emptyTitle="No posts yet" emptyDescription={`@${profile.username} hasn't posted yet.`} />
        )}
        {tab === "media" && (
          <Feed
            fetcher={async (c) => {
              const res = await postsApi.byUser(profile.username, c);
              return { ...res, items: res.items.filter((p) => p.media.length > 0) };
            }}
            emptyTitle="No media"
            emptyDescription="Photo and video posts will appear here."
          />
        )}
        {tab === "saved" && isSelf && (
          <Feed fetcher={(c) => postsApi.feed(c)} emptyTitle="Nothing saved" emptyDescription="Saved posts appear here." />
        )}
        {tab === "about" && (
          <Card>
            <CardContent className="space-y-2 py-6 text-sm">
              <p><span className="text-muted-foreground">Display name:</span> {profile.displayName}</p>
              <p><span className="text-muted-foreground">Username:</span> @{profile.username}</p>
              {profile.location && <p><span className="text-muted-foreground">Location:</span> {profile.location}</p>}
              {profile.website && <p><span className="text-muted-foreground">Website:</span> <a href={profile.website} className="text-primary hover:underline">{profile.website}</a></p>}
              {profile.bio && <p><span className="text-muted-foreground">Bio:</span> {profile.bio}</p>}
            </CardContent>
          </Card>
        )}
        {tab === "activity" && (
          <Card>
            <CardContent className="py-6 text-sm text-muted-foreground">
              Activity, likes, and recently interacted posts will appear here.
            </CardContent>
          </Card>
        )}
        {tab === "professional" && isSelf && (
          <Card>
            <CardContent className="py-6">
              <p className="mb-3 text-sm text-muted-foreground">Manage your resume, experience, skills, and open-to-work status.</p>
              <Link href="/professional">
                <Button size="sm">Open Professional Profile</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
