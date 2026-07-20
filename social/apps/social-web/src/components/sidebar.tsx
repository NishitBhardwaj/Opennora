"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@openora/ui";
import {
  HomeIcon,
  CompassIcon,
  UserIcon,
  BookmarkIcon,
  SettingsIcon,
  BellIcon,
  StoreIcon,
  BriefcaseIcon,
  UsersIcon,
  MessageIcon,
  ActivityIcon,
} from "@openora/ui";
import { useAuthStore } from "@/store/auth";

const nav = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/explore", label: "Explore", icon: CompassIcon },
  { href: "/notifications", label: "Notifications", icon: BellIcon },
  { href: "/saved", label: "Saved", icon: BookmarkIcon },
  { href: "/business", label: "Business", icon: BriefcaseIcon },
  { href: "/jobs", label: "Jobs", icon: BriefcaseIcon },
  { href: "/communities", label: "Communities", icon: UsersIcon },
  { href: "/groups", label: "Groups", icon: UsersIcon },
  { href: "/forums", label: "Forums", icon: MessageIcon },
  { href: "/events", label: "Events", icon: ActivityIcon },
  { href: "/creator", label: "Creator", icon: ActivityIcon },
  { href: "/collections", label: "Collections", icon: StoreIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAuthStore();

  const items = profile
    ? [
        ...nav.slice(0, 3),
        { href: `/profile/${profile.username}`, label: "Profile", icon: UserIcon },
        ...nav.slice(3),
      ]
    : nav;

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 border-r border-border px-3 py-4 md:block">
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
