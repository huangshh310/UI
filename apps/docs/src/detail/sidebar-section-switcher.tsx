"use client";

import { SECTION_META } from "@/registry/helpers";
import type { EntryKind } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";

export const SECTION_ORDER: readonly EntryKind[] = ["component", "block", "template"];

export const SectionSwitcher = ({
  activeKind,
  onNavigate,
}: {
  activeKind: EntryKind;
  onNavigate?: () => void;
}) => (
  <div className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl bg-(--site-tile) p-1">
    {SECTION_ORDER.map((kind) => {
      const meta = SECTION_META[kind];
      const active = kind === activeKind;
      return (
        <IntentLink
          key={kind}
          href={meta.href}
          onClick={onNavigate}
          aria-current={active ? "true" : undefined}
          className={`rounded-xl px-2 py-1.5 text-center text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring ${
            active
              ? "bg-(--site-surface) text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {meta.label}
        </IntentLink>
      );
    })}
  </div>
);
