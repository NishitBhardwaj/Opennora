"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Skeleton } from "@openora/ui";
import { forumsApi } from "@/lib/social";
import type { Forum } from "@/types";

export default function ForumsPage() {
  const router = useRouter();
  const [forums, setForums] = useState<Forum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    forumsApi.list().then(setForums).catch(() => setForums([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Forums</h1>
      {forums.map((f) => (
        <Card key={f.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/forums/${f.slug}`)}>
          <CardContent className="space-y-1 py-4">
            <h3 className="font-semibold">{f.name}</h3>
            <p className="text-sm text-muted-foreground">{f.description}</p>
            {f.category && <Badge variant="secondary">{f.category}</Badge>}
          </CardContent>
        </Card>
      ))}
      {forums.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No forums yet.</CardContent></Card>}
    </div>
  );
}
