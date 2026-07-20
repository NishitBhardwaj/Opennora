"use client";

import { useState } from "react";
import { Avatar, Button, Textarea, Card, CardContent } from "@openora/ui";
import { ImageIcon, SendIcon } from "@openora/ui";
import { postsApi } from "@/lib/social";
import { useAuthStore } from "@/store/auth";

export function PostComposer({ onPosted }: { onPosted?: (post: unknown) => void }) {
  const { profile } = useAuthStore();
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const text = content.trim();
    if (!text || busy) return;
    setBusy(true);
    try {
      const post = await postsApi.create({ content: text });
      setContent("");
      onPosted?.(post);
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex gap-3 py-4">
        <Avatar
          src={profile?.avatarUrl ?? undefined}
          alt={profile?.displayName}
          fallback={profile?.displayName}
        />
        <div className="flex-1 space-y-3">
          <Textarea
            placeholder="What's happening on Opennora?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" type="button" aria-label="Add media">
              <ImageIcon className="h-5 w-5 text-primary" />
            </Button>
            <Button onClick={submit} disabled={busy || !content.trim()}>
              <SendIcon className="mr-2 h-4 w-4" />
              Post
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
