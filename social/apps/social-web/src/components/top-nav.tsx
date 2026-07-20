"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useAppLauncherStore } from "@/store/appLauncher";
import {
  Avatar,
  Button,
  Dropdown,
  Input,
  ThemeToggle,
  GridIcon,
  SearchIcon,
  BellIcon,
  MessageIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
} from "@openora/ui";
import { AppLauncher } from "./app-launcher";

export function TopNav() {
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();
  const { toggle: toggleLauncher } = useAppLauncherStore();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            O
          </span>
          <span className="hidden sm:inline">Opennora</span>
        </Link>

        <div className="relative ml-2 hidden flex-1 max-w-md md:block">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search Opennora"
            className="pl-9"
            onFocus={() => router.push("/search")}
          />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLauncher}
            aria-label="App launcher"
            className="h-9 w-9"
          >
            <GridIcon className="h-5 w-5" />
          </Button>

          <Link href="/notifications">
            <Button variant="ghost" size="icon" aria-label="Notifications" className="h-9 w-9 relative">
              <BellIcon className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            </Button>
          </Link>

          <Link href="/messages">
            <Button variant="ghost" size="icon" aria-label="Messages" className="h-9 w-9">
              <MessageIcon className="h-5 w-5" />
            </Button>
          </Link>

          <ThemeToggle />

          {user ? (
            <Dropdown
              trigger={
                <Avatar
                  src={profile?.avatarUrl ?? undefined}
                  alt={profile?.displayName ?? user.email}
                  fallback={profile?.displayName ?? user.email}
                  size="sm"
                />
              }
              items={[
                {
                  label: "Profile",
                  icon: <UserIcon className="h-4 w-4" />,
                  onClick: () => router.push("/profile"),
                },
                {
                  label: "Settings",
                  icon: <SettingsIcon className="h-4 w-4" />,
                  onClick: () => router.push("/settings"),
                },
                {
                  label: "Log out",
                  icon: <LogOutIcon className="h-4 w-4" />,
                  danger: true,
                  onClick: () => {
                    logout();
                    router.push("/login");
                  },
                },
              ]}
            />
          ) : (
            <Link href="/login">
              <Button size="sm">Log in</Button>
            </Link>
          )}
        </div>
      </div>

      <AppLauncher />
    </header>
  );
}
