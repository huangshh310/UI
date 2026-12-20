"use client";

import { ExternalLink } from "lucide-react";
import { BadgeGlyph } from "./reasoning-summary.icons.js";
import { isSafeHttpUrl } from "./reasoning-summary.model.js";
import type { ReasonSource } from "./reasoning-summary.types.js";
import { useSummaryView } from "./reasoning-summary.labels.js";

function SourceRow({ src }: { src: ReasonSource }) {
  const safe = isSafeHttpUrl(src.href);
  return (
    <li className="flex min-h-[28px] items-center justify-between gap-2">
      <span className="inline-flex min-w-0 items-center gap-2">
        <BadgeGlyph name={src.name} icon={src.icon} />
        {safe ? (
          <a
            href={src.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 truncate font-medium no-underline hover:underline"
            style={{ color: "var(--rs-strong)" }}
          >
            <span className="truncate">{src.name}</span>
            <ExternalLink className="size-3 shrink-0 opacity-55" aria-hidden="true" />
          </a>
        ) : (
          <span className="truncate font-medium" style={{ color: "var(--rs-strong)" }}>
            {src.name}
          </span>
        )}
      </span>
      {src.detail && (
        <span className="shrink-0 truncate text-[11.5px]" style={{ color: "var(--rs-muted)" }}>
          {src.detail}
        </span>
      )}
    </li>
  );
}

export function SourcesPanel({
  id,
  open,
  sources,
  extraCount,
}: {
  id: string;
  open: boolean;
  sources: readonly ReasonSource[];
  extraCount: number;
}) {
  const { labels } = useSummaryView();
  return (
    <div id={id} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <ul
          aria-label={labels.sourcesList}
          className="m-0 grid list-none gap-1 pt-2 pl-0 text-[12px]"
        >
          {sources.map((src, idx) => (
            <SourceRow key={src.id ?? `${src.name}-${idx}`} src={src} />
          ))}
          {extraCount > 0 && (
            <li className="pt-1 pl-7 text-[11.5px]" style={{ color: "var(--rs-muted)" }}>
              {labels.moreSources(extraCount)}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
