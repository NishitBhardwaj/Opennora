"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Textarea, Skeleton } from "@openora/ui";
import { jobsApi, professionalApi } from "@/lib/social";
import type { Job } from "@/types";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeTitle, setResumeTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    jobsApi.get(id).then(setJob).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!job) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">Job not found.</CardContent></Card>;

  const apply = async () => {
    await jobsApi.apply(id, { coverLetter });
    setApplied(true);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Card>
        <CardContent className="space-y-3 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">{job.title}</h1>
              <p className="text-muted-foreground">
                {job.company?.name ?? job.poster.profile?.displayName}
                {job.location ? ` · ${job.location}` : ""}
                {job.remote ? " · Remote" : ""}
              </p>
            </div>
            <Badge>{job.status}</Badge>
          </div>
          {job.category && <Badge variant="secondary">{job.category}</Badge>}
          {(job.salaryMin || job.salaryMax) && (
            <p className="font-medium">
              {job.salaryMin && `${job.currency} ${job.salaryMin.toLocaleString()}`}
              {job.salaryMin && job.salaryMax && " – "}
              {job.salaryMax && `${job.salaryMax.toLocaleString()}`}
            </p>
          )}
          <p className="whitespace-pre-wrap text-sm">{job.description}</p>
        </CardContent>
      </Card>

      {!applied ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Apply</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Cover letter (optional)"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={apply}>Submit application</Button>
              <Button variant="outline" onClick={() => router.push("/jobs")}>
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-6 text-center text-muted-foreground">
            Application submitted!{" "}
            <Button variant="secondary" onClick={() => router.push("/jobs/applications")}>
              View my applications
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
