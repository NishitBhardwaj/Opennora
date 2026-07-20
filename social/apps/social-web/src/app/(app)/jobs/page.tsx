"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Tabs, Skeleton } from "@openora/ui";
import { jobsApi, companiesApi } from "@/lib/social";
import type { Job, CompanyPage } from "@/types";

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<CompanyPage[]>([]);
  const [q, setQ] = useState("");
  const [remote, setRemote] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      jobsApi.list({ q: q || undefined, remote: remote || undefined }),
      companiesApi.list(),
    ])
      .then(([j, c]) => {
        setJobs(j.items);
        setCompanies(c);
      })
      .finally(() => setLoading(false));
  }, [q, remote]);

  return (
    <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search jobs..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="max-w-sm"
          />
          <Button variant={remote ? "default" : "outline"} size="sm" onClick={() => setRemote(!remote)}>
            Remote
          </Button>
          <Button size="sm" onClick={() => router.push("/jobs/post")}>
            Post a job
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-28 w-full rounded-xl" />
        ) : jobs.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">No jobs found.</CardContent>
          </Card>
        ) : (
          jobs.map((job) => (
            <Card key={job.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/jobs/${job.id}`)}>
              <CardContent className="space-y-2 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {job.company?.name ?? job.poster.profile?.displayName}
                      {job.location ? ` · ${job.location}` : ""}
                      {job.remote ? " · Remote" : ""}
                    </p>
                  </div>
                  {job.remote && <Badge>Remote</Badge>}
                </div>
                {job.category && <Badge variant="secondary">{job.category}</Badge>}
                <p className="line-clamp-2 text-sm text-muted-foreground">{job.description}</p>
                {(job.salaryMin || job.salaryMax) && (
                  <p className="text-sm font-medium">
                    {job.salaryMin && `${job.currency} ${job.salaryMin.toLocaleString()}`}
                    {job.salaryMin && job.salaryMax && " – "}
                    {job.salaryMax && `${job.salaryMax.toLocaleString()}`}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Companies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {companies.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span className="font-medium">{c.name}</span>
                {c.verified && <Badge variant="secondary">Verified</Badge>}
              </div>
            ))}
            {companies.length === 0 && <p className="text-sm text-muted-foreground">No companies yet.</p>}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
