"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Skeleton } from "@openora/ui";
import { communitiesApi } from "@/lib/social";
import type { Community } from "@/types";

export default function CommunitiesPage() {
  const router = useRouter();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const load = () => {
    setLoading(true);
    communitiesApi.list({ q: q || undefined }).then((r) => setCommunities(r.items)).finally(() => setLoading(false));
  };

  useEffect(load, [q]);

  const create = async () => {
    if (!name) return;
    await communitiesApi.create({ name, description: "" });
    setName("");
    setCreating(false);
    load();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Communities</h1>
        <Button size="sm" onClick={() => setCreating(!creating)}>
          New community
        </Button>
      </div>

      {creating && (
        <Card>
          <CardContent className="flex gap-2 py-4">
            <Input placeholder="Community name" value={name} onChange={(e) => setName(e.target.value)} />
            <Button onClick={create} disabled={!name}>Create</Button>
          </CardContent>
        </Card>
      )}

      <Input placeholder="Search communities..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />

      {loading ? (
        <Skeleton className="h-24 w-full rounded-xl" />
      ) : communities.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">No communities found.</CardContent>
        </Card>
      ) : (
        communities.map((c) => (
          <Card key={c.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/communities/${c.slug}`)}>
            <CardContent className="space-y-1 py-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{c.name}</h3>
                {c.isPrivate && <Badge variant="secondary">Private</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{c.description}</p>
              <p className="text-xs text-muted-foreground">
                {c._count.members} members · {c._count.posts} posts
              </p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
