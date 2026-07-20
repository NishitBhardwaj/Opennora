"use client";

import { APP_MODULES, useAppLauncherStore } from "@/store/appLauncher";
import { Modal } from "@openora/ui";
import {
  SocialGlyph,
  MarketplaceGlyph,
  JobsGlyph,
  CreatorGlyph,
  BusinessGlyph,
  AiGlyph,
} from "./module-icons";

const glyphs = {
  social: SocialGlyph,
  marketplace: MarketplaceGlyph,
  jobs: JobsGlyph,
  creator: CreatorGlyph,
  business: BusinessGlyph,
  ai: AiGlyph,
};

export function AppLauncher() {
  const { open, setOpen } = useAppLauncherStore();

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Opennora Apps">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {APP_MODULES.map((m) => {
          const Glyph = glyphs[m.icon];
          return (
            <a
              key={m.key}
              href={m.href}
              onClick={() => setOpen(false)}
              className="group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                <Glyph className="h-6 w-6" />
              </span>
              <span className="text-sm font-semibold text-foreground">{m.label}</span>
              <span className="text-xs text-muted-foreground">{m.description}</span>
            </a>
          );
        })}
      </div>
    </Modal>
  );
}
