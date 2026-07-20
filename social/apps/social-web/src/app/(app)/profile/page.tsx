"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import {
  Avatar,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Textarea,
  useToast,
  Skeleton,
} from "@openora/ui";
import type { Profile } from "@/types";
import { ProfileView } from "@/components/social/profile-view";

export default function ProfilePage() {
  const { token, profile: stored, setProfile } = useAuthStore();
  const { toast } = useToast();
  const [profile, setLocal] = useState<Profile | null>(stored);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .get<Profile>("/profile", token)
      .then((res) => {
        setLocal(res);
        setProfile(res);
      })
      .finally(() => setLoading(false));
  }, [token, setProfile]);

  async function uploadMedia(file: File, kind: "avatar" | "cover") {
    if (!token) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:5000/api/v1"}/media/upload/${kind}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      },
    );
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url as string;
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !profile) return;
    setSaving(true);
    try {
      let avatarUrl = profile.avatarUrl ?? undefined;
      let coverUrl = profile.coverUrl ?? undefined;
      if (avatarFile) avatarUrl = await uploadMedia(avatarFile, "avatar");
      if (coverFile) coverUrl = await uploadMedia(coverFile, "cover");

      const updated = await api.put<Profile>(
        "/profile",
        {
          displayName: profile.displayName,
          bio: profile.bio,
          location: profile.location,
          website: profile.website,
          avatarUrl,
          coverUrl,
        },
        token,
      );
      setLocal(updated);
      setProfile(updated);
      toast({ variant: "success", title: "Profile updated" });
    } catch {
      toast({ variant: "destructive", title: "Could not save profile" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-24 w-24 -mt-12 rounded-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!profile) return <p>Profile not found.</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative h-40 bg-gradient-to-r from-primary/40 via-secondary/30 to-accent/30">
          {profile.coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.coverUrl} alt="cover" className="h-full w-full object-cover" />
          )}
          <label className="absolute bottom-3 right-3 cursor-pointer rounded-lg bg-background/80 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-background">
            Change cover
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-12 mb-3 flex items-end justify-between">
            <div className="relative">
              <Avatar
                src={profile.avatarUrl ?? undefined}
                alt={profile.displayName}
                fallback={profile.displayName}
                size="xl"
                className="ring-4 ring-card"
              />
              <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground">
                Edit
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            {avatarFile && (
              <span className="text-xs text-muted-foreground">
                {avatarFile.name} selected
              </span>
            )}
          </div>

          <form onSubmit={onSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">Display name</Label>
                <Input
                  id="displayName"
                  value={profile.displayName}
                  onChange={(e) =>
                    setLocal({ ...profile, displayName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={profile.location ?? ""}
                  onChange={(e) => setLocal({ ...profile, location: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={profile.bio ?? ""}
                onChange={(e) => setLocal({ ...profile, bio: e.target.value })}
                placeholder="Tell the world about yourself"
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={profile.website ?? ""}
                onChange={(e) => setLocal({ ...profile, website: e.target.value })}
                placeholder="https://"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Card>
        <CardContent className="py-6">
          <p className="text-sm text-muted-foreground">
            Posts, About, Media, and Activity tabs will appear here in the Social phase.
          </p>
        </CardContent>
      </Card>

      {profile && (
        <ProfileView profile={profile} loading={false} isSelf />
      )}
    </div>
  );
}
