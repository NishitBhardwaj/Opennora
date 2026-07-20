"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, Button, Avatar, Textarea, Skeleton } from "@openora/ui";
import { forumsApi } from "@/lib/social";
import type { ForumThread } from "@/types";

export default function ThreadDetailPage() {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const [thread, setThread] = useState<ForumThread | null>(null);
  const [replies, setReplies] = useState<{ id: string; content: string; author: { id: string; profile: any }; createdAt: string }[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    forumsApi.get(slug).then((f) => {
      const t = f.threads.find((x) => x.id === id) ?? null;
      setThread(t);
      setLoading(false);
    });
  }, [slug, id]);

  // Replies are embedded only on detailed fetch; rely on a simple reply listing pattern.
  const addReply = async () => {
    if (!content.trim()) return;
    await forumsApi.reply(id, content);
    setContent("");
    setReplies((r) => [...r, { id: Date.now().toString(), content, author: { id: "me", profile: null }, createdAt: new Date().toISOString() }]);
  };

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!thread) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Thread not found.</CardContent></Card>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Card>
        <CardContent className="space-y-2 py-4">
          <h1 className="text-xl font-bold">{thread.title}</h1>
          <p className="whitespace-pre-wrap text-sm">{thread.content}</p>
          <p className="text-xs text-muted-foreground">by {thread.author.profile?.displayName}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 py-4">
          <Textarea placeholder="Add a reply..." value={content} onChange={(e) => setContent(e.target.value)} />
          <Button size="sm" onClick={addReply} disabled={!content.trim()}>Reply</Button>
        </CardContent>
      </Card>

      {replies.map((r) => (
        <Card key={r.id}>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center gap-2">
              <Avatar src={r.author.profile?.avatarUrl ?? ""} alt="?" size="sm" />
              <span className="text-sm font-medium">{r.author.profile?.displayName ?? "You"}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm">{r.content}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
