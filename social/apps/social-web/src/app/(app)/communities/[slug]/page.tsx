"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Avatar, Skeleton, Textarea } from "@openora/ui";
import { communitiesApi } from "@/lib/social";
import type { Community, CommunityPost } from "@/types";

export default function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newContent, setNewContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);

  const load = () => {
    communitiesApi.get(slug).then(setCommunity).catch(() => setCommunity(null));
    communitiesApi.posts(slug).then((r) => setPosts(r.items)).finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  const toggleJoin = async () => {
    if (joined) {
      await communitiesApi.leave(slug);
      setJoined(false);
    } else {
      await communitiesApi.join(slug);
      setJoined(true);
    }
  };

  const addPost = async () => {
    if (!newContent.trim()) return;
    await communitiesApi.createPost(slug, { content: newContent });
    setNewContent("");
    load();
  };

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!community) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Community not found.</CardContent></Card>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{community.name}</h1>
          <p className="text-sm text-muted-foreground">{community.description}</p>
        </div>
        <Button onClick={toggleJoin} variant={joined ? "outline" : "default"}>
          {joined ? "Leave" : "Join"}
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-2 py-4">
          <Textarea placeholder="Share something with the community..." value={newContent} onChange={(e) => setNewContent(e.target.value)} />
          <Button size="sm" onClick={addPost} disabled={!newContent.trim()}>Post</Button>
        </CardContent>
      </Card>

      {posts.map((p) => (
        <Card key={p.id}>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center gap-2">
              <Avatar src={p.author.profile?.avatarUrl ?? ""} alt={p.author.profile?.displayName ?? "?"} size="sm" />
              <span className="text-sm font-medium">{p.author.profile?.displayName}</span>
              {p.flair && <Badge variant="secondary">{p.flair}</Badge>}
            </div>
            {p.title && <h3 className="font-semibold">{p.title}</h3>}
            <p className="whitespace-pre-wrap text-sm">{p.content}</p>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span>▲ {p.upvotes}</span>
              <span>▼ {p.downvotes}</span>
            </div>
          </CardContent>
        </Card>
      ))}
      {posts.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No posts yet.</CardContent></Card>}
    </div>
  );
}
