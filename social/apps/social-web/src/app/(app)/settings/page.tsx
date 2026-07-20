"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import {
  Tabs,
  Card,
  CardContent,
  Switch,
  Button,
  Input,
  Label,
  useToast,
  Alert,
} from "@openora/ui";
import type { UserSettings } from "@/types";

const sections = [
  "Profile",
  "Account",
  "Appearance",
  "Privacy",
  "Notifications",
  "Security",
  "Connected Apps",
  "Devices",
  "Help",
];

export default function SettingsPage() {
  const { token, user } = useAuthStore();
  const { toast } = useToast();
  const [tab, setTab] = useState("Profile");
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    api
      .get<UserSettings>("/settings", token)
      .then(setSettings)
      .finally(() => setLoading(false));
  }, [token]);

  async function saveSettings(patch: Partial<UserSettings>) {
    if (!token) return;
    const updated = await api.put<UserSettings>("/settings", patch, token);
    setSettings(updated);
    toast({ variant: "success", title: "Settings saved" });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <Tabs items={sections.map((s) => ({ key: s, label: s }))} value={tab} onValueChange={setTab} />
      <Card>
        <CardContent className="py-6">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : tab === "Appearance" ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Theme is applied instantly across the whole ecosystem.
              </p>
              <div className="flex gap-2">
                {(["dark", "light", "system"] as const).map((t) => (
                  <Button
                    key={t}
                    variant={settings?.theme === t ? "default" : "outline"}
                    size="sm"
                    onClick={() => saveSettings({ theme: t })}
                  >
                    {t[0].toUpperCase() + t.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          ) : tab === "Notifications" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Email notifications</p>
                  <p className="text-xs text-muted-foreground">Order and security emails</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Push notifications</p>
                  <p className="text-xs text-muted-foreground">Real-time alerts</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          ) : tab === "Account" ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={user?.email} disabled />
              </div>
              <Alert variant="warning">
                Account deletion and email changes are enabled in a later phase.
              </Alert>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              The “{tab}” section is a placeholder in Phase 1. Structure is in place; full
              functionality arrives in later phases.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
