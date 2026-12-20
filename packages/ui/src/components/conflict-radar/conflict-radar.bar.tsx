"use client";

/**
 * ConflictRadar 顶栏：雷达标记、标题与可选 Merge 按钮（含禁用原因文案）。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import type { ConflictRadarLabels } from "./conflict-radar.types.js";
import { mergeLabel } from "./conflict-radar.utils.js";
import { RADAR_FOCUS } from "./conflict-radar.variants.js";

const RadarMark = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 text-trail">
    <circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
    <circle cx="8" cy="8" r="3.3" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
    <path d="M8 8 12.6 3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="11.2" cy="10.6" r="1.3" fill="currentColor" />
  </svg>
);

export const ConflictRadarBar = ({
  title,
  unresolved,
  running,
  branches,
  merged,
  ready,
  settled,
  labels,
  onMerge,
}: {
  title: ReactNode;
  unresolved: number;
  running: number;
  branches: number;
  merged: boolean;
  ready: boolean;
  settled: boolean;
  labels: ConflictRadarLabels;
  onMerge?: () => void;
}) => (
  <header data-slot="conflict-radar-bar" className="flex h-13 items-center gap-2.5 pr-3 pl-4">
    <RadarMark />
    <span
      className="min-w-0 flex-1 truncate font-medium text-foreground"
      title={typeof title === "string" ? title : undefined}
    >
      {title}
    </span>
    {onMerge && settled && (
      <button
        type="button"
        data-slot="conflict-radar-merge"
        disabled={!ready}
        onClick={onMerge}
        className={cn(
          "inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast)",
          ready
            ? "cursor-pointer bg-foreground text-background hover:opacity-90"
            : "bg-card text-muted-foreground shadow-xs ring-1 ring-border/60",
          RADAR_FOCUS,
        )}
      >
        {merged && <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />}
        <span>{mergeLabel(unresolved, running, branches, merged, labels)}</span>
      </button>
    )}
  </header>
);
