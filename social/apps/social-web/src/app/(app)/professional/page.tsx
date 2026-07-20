"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Card, CardContent, CardHeader, CardTitle, Button, Input, Textarea, Badge, Skeleton, Tabs,
} from "@openora/ui";
import { professionalApi } from "@/lib/social";
import type { ProfessionalProfile } from "@/types";

export default function ProfessionalProfilePage() {
  const params = useParams<{ username?: string }>();
  const isSelf = !params.username;
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("about");
  const [headline, setHeadline] = useState("");
  const [about, setAbout] = useState("");
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    const loader = isSelf ? professionalApi.me() : professionalApi.byUsername(params.username!);
    loader
      .then((p) => {
        setProfile(p);
        setHeadline(p.headline ?? "");
        setAbout(p.about ?? "");
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [isSelf, params.username]);

  if (loading) return <Skeleton className="mx-auto h-40 max-w-3xl rounded-xl" />;
  if (!profile) return <Card className="mx-auto max-w-3xl"><CardContent className="py-8 text-center">No professional profile.</CardContent></Card>;

  const save = async () => {
    const p = await professionalApi.update({ headline, about });
    setProfile(p);
  };

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    await professionalApi.addSkill(newSkill);
    const p = await professionalApi.me();
    setProfile(p);
    setNewSkill("");
  };

  const removeSkill = async (id: string) => {
    await professionalApi.removeSkill(id);
    setProfile({ ...profile, skills: profile.skills.filter((s) => s.id !== id) });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{profile.headline || "Professional Profile"}</h1>
        {profile.openToWork && <Badge>Open to work</Badge>}
        {isSelf && <Button size="sm" onClick={save}>Save</Button>}
      </div>

      {isSelf && (
        <Tabs items={[{ key: "about", label: "About" }, { key: "experience", label: "Experience" }, { key: "skills", label: "Skills" }, { key: "portfolio", label: "Portfolio" }]} value={tab} onValueChange={setTab} />
      )}

      {tab === "about" && (
        <Card>
          <CardContent className="space-y-3 py-4">
            {isSelf ? (
              <>
                <Input placeholder="Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
                <Textarea placeholder="About" value={about} onChange={(e) => setAbout(e.target.value)} />
              </>
            ) : (
              <p className="text-sm">{profile.about}</p>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "experience" && (
        <div className="space-y-3">
          {profile.experiences.map((exp) => (
            <Card key={exp.id}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{exp.title}</h3>
                  {isSelf && <Button size="sm" variant="ghost" onClick={() => professionalApi.removeExperience(exp.id).then(() => setProfile({ ...profile, experiences: profile.experiences.filter((x) => x.id !== exp.id) }))}>Remove</Button>}
                </div>
                <p className="text-sm text-muted-foreground">{exp.company}{exp.location ? ` · ${exp.location}` : ""}</p>
                <p className="text-xs text-muted-foreground">{new Date(exp.startDate).getFullYear()} – {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : ""}</p>
                {exp.description && <p className="mt-1 text-sm">{exp.description}</p>}
              </CardContent>
            </Card>
          ))}
          {profile.experiences.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No experience yet.</CardContent></Card>}
        </div>
      )}

      {tab === "skills" && (
        <Card>
          <CardContent className="space-y-3 py-4">
            {isSelf && (
              <div className="flex gap-2">
                <Input placeholder="Add a skill" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} />
                <Button size="sm" onClick={addSkill}>Add</Button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <Badge key={s.id} variant="secondary" className="cursor-pointer" onClick={() => isSelf ? removeSkill(s.id) : professionalApi.endorseSkill(s.id)}>
                  {s.name} · {s.endorsements} {isSelf ? "✕" : "▲"}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "portfolio" && (
        <div className="space-y-3">
          {profile.portfolios.map((p) => (
            <Card key={p.id}>
              <CardContent className="py-4">
                <h3 className="font-semibold">{p.title}</h3>
                {p.summary && <p className="text-sm text-muted-foreground">{p.summary}</p>}
                {p.projectUrl && <a className="text-sm text-primary" href={p.projectUrl} target="_blank" rel="noreferrer">View project</a>}
              </CardContent>
            </Card>
          ))}
          {profile.portfolios.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">No portfolio items.</CardContent></Card>}
        </div>
      )}
    </div>
  );
}
