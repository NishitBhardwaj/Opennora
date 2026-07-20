"use client";

import { useState } from "react";
import Link from "next/link";
import { Input, Card, CardContent, Tabs, EmptyState, Avatar } from "@openora/ui";
import { SearchIcon, CompassIcon, VerifiedIcon } from "@openora/ui";
import { searchApi, jobsApi, communitiesApi } from "@/lib/social";
import type { Profile, Post, Hashtag, Job, Community } from "@/types";
import { PostCard } from "@/components/social/post-card";
import { useAuthStore } from "@/store/auth";

type Scope = "all" | "users" | "posts" | "hashtags" | "businesses" | "products" | "jobs" | "communities";

export default function SearchPage() {
  const { user } = useAuthStore();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [users, setUsers] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [hashtags, setHashtags] = useState<Hashtag[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [searched, setSearched] = useState(false);

  async function run(value: string, s: Scope) {
    if (s === "businesses" || s === "products") {
      setSearched(Boolean(value.trim()));
      return;
    }
    if (!value.trim()) {
      setUsers([]);
      setPosts([]);
      setHashtags([]);
      setJobs([]);
      setCommunities([]);
      setSearched(false);
      return;
    }
    if (s === "jobs") {
      const r = await jobsApi.list({ q: value }).catch(() => ({ items: [] as Job[] }));
      setJobs(r.items);
      setSearched(true);
      return;
    }
    if (s === "communities") {
      const r = await communitiesApi.list({ q: value }).catch(() => ({ items: [] as Community[] }));
      setCommunities(r.items);
      setSearched(true);
      return;
    }
    try {
      const res = await searchApi.search(value, s);
      setUsers(res.users);
      setPosts(res.posts);
      setHashtags(res.hashtags);
      setSearched(true);
    } catch {
      // ignore
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setQ(v);
    run(v, scope);
  }

  function onScope(s: string) {
    const sc = s as Scope;
    setScope(sc);
    run(q, sc);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Search</h1>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={onChange} placeholder="Search people, posts, #hashtags…" className="pl-9" />
      </div>

      <Tabs
        items={[
          { key: "all", label: "All" },
          { key: "users", label: "People" },
          { key: "posts", label: "Posts" },
          { key: "hashtags", label: "Tags" },
          { key: "businesses", label: "Businesses" },
          { key: "products", label: "Products" },
          { key: "jobs", label: "Jobs" },
          { key: "communities", label: "Communities" },
        ]}
        value={scope}
        onValueChange={onScope}
      />

      {(scope === "businesses" || scope === "products") && (
        <div className="rounded-lg border border-border bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
          {scope === "products" ? "Product" : "Business"} search happens in the Marketplace.
          <div className="mt-2">
            <a
              href={`http://localhost:3001/search?q=${encodeURIComponent(q)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              Open Marketplace search for “{q || "everything"}”
            </a>
          </div>
        </div>
      )}

      {!searched ? (
        <Card>
          <CardContent className="py-8">
            <EmptyState icon={<SearchIcon className="h-8 w-8" />} title="Search Opennora" description="Find people, posts, and trending hashtags." />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {(scope === "all" || scope === "users") && users.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">People</h2>
              <ul className="space-y-2">
                {users.map((p) => (
                  <li key={p.id}>
                    <Link href={`/profile/${p.username}`} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-muted">
                      <Avatar src={p.avatarUrl ?? undefined} alt={p.displayName} fallback={p.displayName} />
                      <div>
                        <p className="text-sm font-medium">
                          {p.displayName}
                          {p.verified && <VerifiedIcon className="ml-1 inline h-4 w-4 text-primary" />}
                        </p>
                        <p className="text-xs text-muted-foreground">@{p.username}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(scope === "all" || scope === "hashtags") && hashtags.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Hashtags</h2>
              <ul className="flex flex-wrap gap-2">
                {hashtags.map((t) => (
                  <li key={t.id}>
                    <Link href={`/hashtag/${t.tag}`} className="rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-primary hover:underline">
                      #{t.tag}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(scope === "all" || scope === "posts") && posts.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-muted-foreground">Posts</h2>
              {posts.map((p) => (
                <PostCard key={p.id} post={p} currentUserId={user?.id} />
              ))}
            </section>
          )}

          {scope === "jobs" && jobs.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Jobs</h2>
              {jobs.map((j) => (
                <Link key={j.id} href={`/jobs/${j.id}`} className="block rounded-lg border border-border p-3 hover:bg-muted">
                  <p className="text-sm font-medium">{j.title}</p>
                  <p className="text-xs text-muted-foreground">{j.company?.name ?? j.poster.profile?.displayName}</p>
                </Link>
              ))}
            </section>
          )}

          {scope === "communities" && communities.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground">Communities</h2>
              {communities.map((c) => (
                <Link key={c.id} href={`/communities/${c.slug}`} className="block rounded-lg border border-border p-3 hover:bg-muted">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                </Link>
              ))}
            </section>
          )}

          {users.length === 0 && posts.length === 0 && hashtags.length === 0 && jobs.length === 0 && communities.length === 0 && (
            <Card>
              <CardContent className="py-8">
                <EmptyState icon={<CompassIcon className="h-8 w-8" />} title={`No results for “${q}”`} description="Try a different keyword or hashtag." />
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
