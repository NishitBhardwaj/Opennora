"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Card, CardContent, Badge, Button, EmptyState, Skeleton } from "@openora/ui";
import { BellIcon, CheckCircleIcon, TrashIcon } from "@openora/ui";
import type { Notification } from "@/types";
import { notificationsApi } from "@/lib/social";

const categoryVariant: Record<string, "primary" | "secondary" | "accent" | "success"> = {
  SYSTEM: "accent",
  SOCIAL: "primary",
  MARKETPLACE: "secondary",
  JOBS: "success",
};

export default function NotificationsPage() {
  const { token } = useAuthStore();
  const router = useRouter();
  const [items, setItems] = useState<Notification[] | null>(null);

  async function load() {
    if (!token) return;
    const list = await notificationsApi.list();
    setItems(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function markRead(id: string) {
    await notificationsApi.markRead(id).catch(() => {});
    setItems((prev) => prev?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? null);
  }

  async function markAll() {
    await notificationsApi.markAllRead().catch(() => {});
    setItems((prev) => prev?.map((n) => ({ ...n, read: true })) ?? null);
  }

  async function remove(id: string) {
    await notificationsApi.remove(id).catch(() => {});
    setItems((prev) => prev?.filter((n) => n.id !== id) ?? null);
  }

  async function seed() {
    await notificationsApi.seed().catch(() => {});
    load();
  }

  if (items === null) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          {unread > 0 && <p className="text-sm text-muted-foreground">{unread} unread</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={markAll}>
            <CheckCircleIcon className="mr-1.5 h-4 w-4" /> Mark all read
          </Button>
          <Button variant="outline" size="sm" onClick={seed}>
            Sample data
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={<BellIcon className="h-8 w-8" />}
              title="You're all caught up"
              description="Notifications from across the ecosystem will show here, grouped by System, Social, Marketplace, and Jobs."
              action={
                <Button variant="secondary" size="sm" onClick={seed}>
                  Add sample notifications
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card
              key={n.id}
              className={`cursor-pointer transition-opacity ${n.read ? "opacity-70" : ""}`}
              onClick={() => {
                if (!n.read) markRead(n.id);
                if (n.actionUrl) router.push(n.actionUrl);
              }}
            >
              <CardContent className="flex items-start gap-3 py-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={categoryVariant[n.category] ?? "default"}>{n.category}</Badge>
                    <p className="text-sm font-semibold">{n.title}</p>
                  </div>
                  {n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(n.id);
                  }}
                  aria-label="Delete"
                >
                  <TrashIcon className="h-4 w-4 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
