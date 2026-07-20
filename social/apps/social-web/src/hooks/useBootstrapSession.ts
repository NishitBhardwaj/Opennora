"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

export function useBootstrapSession() {
  const { token, setProfile } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) return;
    api
      .get<{ profile: import("@/types").Profile }>("/profile", token)
      .then((res) => setProfile(res.profile))
      .catch(() => {});
  }, [token, setProfile, router]);
}
