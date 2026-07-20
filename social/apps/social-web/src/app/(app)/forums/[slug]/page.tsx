"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Textarea, Badge, Skeleton } from "@openora/ui";
import { forumsApi } from "@/lib/social";
import type { Forum, ForumThread } from "@/types";

export default function ForumDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [forum, setForum] = useState<Forum | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    forumsApi.get(slug).then(setForum).catch(() => setForum(null)).finally(() => setLoading(false));
  };
  useEffect(load, [slug]);

  const create = async () => {
    if (!title.trim() || !content.trim()) return;
    await forumsApi.createThread(slug, { title, content });
    setTitle("");
    setContent("");
    load();
  };

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!forum) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Forum not found.</CardContent></Card>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">{forum.name}</h1>

      <Card>
        <CardContent className="space-y-2 py-4">
          <Input placeholder="Thread title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea placeholder="Write your post..." value={content} onChange={(e) => setContent(e.target.value)} />
          <Button size="sm" onClick={create} disabled={!title.trim() || !content.trim()}>Create thread</Button>
        </CardContent>
      </Card>

      {forum.threads.map((t: ForumThread) => (
        <Card key={t.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/forums/${slug}/${t.id}`)}>
          <CardContent className="space-y-1 py-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{t.title}</h3>
              <span className="text-xs text-muted-foreground">▲ {t.upvotes}</span>
            </div>
            <p className="text-sm text-muted-foreground">{t.content}</p>
            <p className="text-xs text-muted-foreground">
              by {t.author.profile?.displayName} · {t._count.replies} replies
            </p>
          </CardContent>
        </Card>
      ))}
      {forum.threads.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No threads yet.</CardContent></Card>}
    </div>
  );
}
