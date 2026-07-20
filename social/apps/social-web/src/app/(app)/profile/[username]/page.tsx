"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { ProfileView } from "@/components/social/profile-view";
import type { Profile } from "@/types";
import { useAuthStore } from "@/store/auth";

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const { profile: self } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const isSelf = self?.username === params.username;

  useEffect(() => {
    api
      .get<Profile>(`/profile/${params.username}`)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [params.username]);

  return <ProfileView profile={isSelf ? self ?? profile : profile} loading={loading && !isSelf} isSelf={isSelf} />;
}
