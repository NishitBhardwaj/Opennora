"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Textarea } from "@openora/ui";
import { companiesApi, jobsApi } from "@/lib/social";
import type { CompanyPage } from "@/types";

export default function PostJobPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyPage[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [remote, setRemote] = useState(false);
  const [companyId, setCompanyId] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    companiesApi.list().then(setCompanies).catch(() => {});
  }, []);

  const submit = async () => {
    setSaving(true);
    try {
      const job = await jobsApi.create({
        title,
        description,
        category: category || undefined,
        location: location || undefined,
        remote,
        companyId: companyId || undefined,
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
      });
      router.push(`/jobs/${job.id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Post a job</h1>
      <Card>
        <CardContent className="space-y-3 py-4">
          <Input placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
            <Input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Min salary" type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            <Input placeholder="Max salary" type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
          </div>
          <select
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
          >
            <option value="">No company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} /> Remote
          </label>
          <Button onClick={submit} disabled={saving || !title}>
            {saving ? "Posting..." : "Post job"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
