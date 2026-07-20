"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Skeleton } from "@openora/ui";
import { groupsApi } from "@/lib/social";
import type { Group } from "@/types";

export default function GroupsPage() {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    groupsApi.list().then(setGroups).catch(() => setGroups([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Groups</h1>
      {groups.map((g) => (
        <Card key={g.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/groups/${g.slug}`)}>
          <CardContent className="space-y-1 py-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{g.name}</h3>
              <Badge variant="secondary">{g.type}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{g.description}</p>
            <p className="text-xs text-muted-foreground">{g._count.members} members</p>
          </CardContent>
        </Card>
      ))}
      {groups.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No groups yet.</CardContent></Card>}
    </div>
  );
}
