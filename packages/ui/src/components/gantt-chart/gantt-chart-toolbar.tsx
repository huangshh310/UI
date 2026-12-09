"use client";

import { Flag, GanttChartSquare, User, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { GANTT_SCALE_OPTIONS, gcFormatShortDate } from "./gantt-chart-scale.js";
import type { GanttScale, GanttTask } from "./gantt-chart.types.js";
import { ganttDotToneMap } from "./gantt-chart.variants.js";

export function GanttToolbar({
  heading,
  activeScale,
  hasToday,
  onScaleSelect,
}: {
  heading: string;
  activeScale: GanttScale;
  hasToday: boolean;
  onScaleSelect: (scale: GanttScale) => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <GanttChartSquare className="size-4" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold tracking-tight text-foreground">{heading}</p>
        {hasToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            今日基准线
          </span>
        ) : null}
      </div>
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">切换甘特图时间刻度</legend>
        {GANTT_SCALE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={opt.id === activeScale}
            onClick={() => onScaleSelect(opt.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              opt.id === activeScale
                ? "bg-foreground text-background shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </fieldset>
    </header>
  );
}

export function GanttInspectorStrip({ task, onClose }: { task: GanttTask; onClose: () => void }) {
  const pct = Math.max(0, Math.min(100, task.progress ?? 0));
  return (
    <div
      data-slot="gantt-inspector"
      className="flex flex-wrap items-start justify-between gap-3 border-t border-border/75 bg-muted/30 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          className={cn(
            "mt-1.5 size-2.5 shrink-0 rounded-full",
            ganttDotToneMap[task.tone ?? "signal"],
          )}
          aria-hidden="true"
        />
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">{task.title}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-2 py-0.5 font-mono text-[11px] text-foreground tabular-nums">
              {task.milestone ? <Flag className="size-3" aria-hidden="true" /> : null}
              {task.milestone ? "关键里程碑" : `进度 ${pct}%`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              {gcFormatShortDate(task.start)} → {gcFormatShortDate(task.end)}
            </span>
            {task.assignee ? (
              <span className="inline-flex items-center gap-1">
                <User className="size-3.5" aria-hidden="true" />
                {task.assignee}
              </span>
            ) : null}
          </div>
          {task.note ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{task.note}</p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭任务详情"
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
