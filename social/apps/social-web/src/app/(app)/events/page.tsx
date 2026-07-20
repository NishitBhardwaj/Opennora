"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Input, Skeleton } from "@openora/ui";
import { eventsApi } from "@/lib/social";
import type { Event } from "@/types";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [upcoming, setUpcoming] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.list({ upcoming }).then(setEvents).catch(() => setEvents([])).finally(() => setLoading(false));
  }, [upcoming]);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Events</h1>
        <Button size="sm" variant={upcoming ? "default" : "outline"} onClick={() => setUpcoming(!upcoming)}>
          {upcoming ? "Upcoming" : "All"}
        </Button>
      </div>
      {events.map((e) => (
        <Card key={e.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/events/${e.id}`)}>
          <CardContent className="space-y-1 py-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{e.title}</h3>
              <Badge variant="secondary">{e.online ? "Online" : "In person"}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{e.description}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(e.startsAt).toLocaleString()} · {e._count.attendees} going
            </p>
          </CardContent>
        </Card>
      ))}
      {events.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No events found.</CardContent></Card>}
    </div>
  );
}
