"use client";

import { Card, CardContent, Avatar, Badge, BriefcaseIcon } from "@openora/ui";
import { VerifiedIcon } from "@openora/ui";
import type { BusinessProfile } from "@/types";

const accountLabels: Record<string, string> = {
  PERSONAL: "Personal",
  CREATOR: "Creator",
  BUSINESS: "Business",
  ORGANIZATION: "Organization",
};

export function SellerBadge({ type, verified }: { type?: string; verified?: string }) {
  if (verified === "VERIFIED" || verified === "PREMIUM") {
    return <VerifiedIcon className="h-4 w-4 text-primary" />;
  }
  if (type && type !== "PERSONAL") {
    return <Badge variant="secondary">{accountLabels[type] ?? type}</Badge>;
  }
  return null;
}

export function BusinessCard({ profile }: { profile: BusinessProfile }) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 py-4">
        <BriefcaseIcon className="h-6 w-6 text-primary" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold">{accountLabels[profile.accountType] ?? profile.accountType} account</p>
            <SellerBadge type={profile.accountType} verified={profile.verifiedStatus} />
          </div>
          {profile.bio && <p className="mt-1 text-sm text-muted-foreground">{profile.bio}</p>}
          {profile.website && (
            <a href={profile.website} className="mt-1 block text-sm text-primary hover:underline">
              {profile.website}
            </a>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {profile.pages.map((p) => (
              <Badge key={p.id} variant="secondary">
                {p.name}
              </Badge>
            ))}
            {profile.companyPages.map((c) => (
              <Badge key={c.id} variant="secondary">
                {c.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
