"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, Button, Textarea, Avatar, Badge, Skeleton } from "@openora/ui";
import { groupsApi } from "@/lib/social";
import type { Group, GroupPost } from "@/types";

export default function GroupDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);

  const load = () => {
    groupsApi.get(slug).then(setGroup).catch(() => setGroup(null));
    groupsApi.posts(slug).then((r) => setPosts(r.items)).finally(() => setLoading(false));
  };
  useEffect(load, [slug]);

  const toggle = async () => {
    if (joined) {
      await groupsApi.leave(slug);
      setJoined(false);
    } else {
      await groupsApi.join(slug);
      setJoined(true);
    }
  };

  const add = async () => {
    if (!content.trim()) return;
    await groupsApi.createPost(slug, { content });
    setContent("");
    load();
  };

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!group) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Group not found.</CardContent></Card>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="text-sm text-muted-foreground">{group.description}</p>
        </div>
        <Button onClick={toggle} variant={joined ? "outline" : "default"}>{joined ? "Leave" : "Join"}</Button>
      </div>

      <Card>
        <CardContent className="space-y-2 py-4">
          <Textarea placeholder="Post to group..." value={content} onChange={(e) => setContent(e.target.value)} />
          <Button size="sm" onClick={add} disabled={!content.trim()}>Post</Button>
        </CardContent>
      </Card>

      {posts.map((p) => (
        <Card key={p.id}>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center gap-2">
              <Avatar src={p.author.profile?.avatarUrl ?? ""} alt={p.author.profile?.displayName ?? "?"} size="sm" />
              <span className="text-sm font-medium">{p.author.profile?.displayName}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm">{p.content}</p>
          </CardContent>
        </Card>
      ))}
      {posts.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No posts yet.</CardContent></Card>}
    </div>
  );
}
