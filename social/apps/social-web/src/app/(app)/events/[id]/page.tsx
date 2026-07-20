"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, Button, Badge, Skeleton } from "@openora/ui";
import { eventsApi } from "@/lib/social";
import type { Event } from "@/types";

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [status, setStatus] = useState("GOING");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.get(id).then(setEvent).catch(() => setEvent(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!event) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Event not found.</CardContent></Card>;

  const rsvp = async (s: string) => {
    setStatus(s);
    await eventsApi.rsvp(id, s).catch(() => {});
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Card>
        <CardContent className="space-y-3 py-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">{event.title}</h1>
            <Badge variant="secondary">{event.online ? "Online" : "In person"}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{event.description}</p>
          <p className="text-sm">
            {new Date(event.startsAt).toLocaleString()}
            {event.venue ? ` · ${event.venue}` : ""}
            {event.onlineLink ? ` · ${event.onlineLink}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            {event._count.attendees} going
            {event.group ? ` · ${event.group.name}` : ""}
            {event.company ? ` · ${event.company.name}` : ""}
          </p>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        {["GOING", "INTERESTED", "DECLINED"].map((s) => (
          <Button key={s} variant={status === s ? "default" : "outline"} size="sm" onClick={() => rsvp(s)}>
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="py-4">
          <h3 className="mb-2 text-sm font-semibold">Attendees</h3>
          <div className="flex flex-wrap gap-2">
            {event.attendees?.map((a: any) => (
              <span key={a.id} className="text-xs text-muted-foreground">
                {a.user.profile?.displayName ?? "User"}
              </span>
            ))}
            {event.attendees?.length === 0 && <span className="text-xs text-muted-foreground">Be the first to RSVP.</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
