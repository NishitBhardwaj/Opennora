"use client";

import { useState } from "react";
import { Button } from "@openora/ui";
import { UserPlusIcon, CheckCircleIcon } from "@openora/ui";
import { followsApi } from "@/lib/social";

export function FollowButton({
  username,
  initialFollowing = false,
}: {
  username: string;
  initialFollowing?: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      if (following) {
        await followsApi.unfollow(username);
        setFollowing(false);
      } else {
        await followsApi.follow(username);
        setFollowing(true);
      }
    } catch {
      // ignore UI errors silently for now
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant={following ? "outline" : "default"}
      size="sm"
      onClick={toggle}
      disabled={busy}
    >
      {following ? (
        <>
          <CheckCircleIcon className="h-4 w-4" /> Following
        </>
      ) : (
        <>
          <UserPlusIcon className="h-4 w-4" /> Follow
        </>
      )}
    </Button>
  );
}
