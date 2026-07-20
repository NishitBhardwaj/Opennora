"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Skeleton } from "@openora/ui";
import { jobsApi } from "@/lib/social";
import type { Application } from "@/types";

export default function MyApplicationsPage() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsApi.myApplications().then(setApps).catch(() => setApps([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">My Applications</h1>
      {apps.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No applications yet. <Button variant="secondary" onClick={() => router.push("/jobs")}>Browse jobs</Button>
          </CardContent>
        </Card>
      ) : (
        apps.map((a) => (
          <Card key={a.id} className="cursor-pointer hover:border-primary/40" onClick={() => router.push(`/jobs/${a.jobId}`)}>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <h3 className="font-semibold">{a.job.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {a.job.company?.name ?? "Company"} · Applied {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Badge variant={a.status === "HIRED" ? "default" : "secondary"}>{a.status}</Badge>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
