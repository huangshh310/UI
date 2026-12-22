"use client";

import { cn } from "@matt-ui/utils";
import { Flag, GanttChartSquare, User, X } from "lucide-react";
import type { ReactNode } from "react";
import type {
  GanttChartLabels,
  GanttDateFormat,
  GanttScale,
  GanttTask,
} from "./gantt-chart.types.js";
import { ganttDotToneMap } from "./gantt-chart.variants.js";

export interface GanttToolbarProps {
  heading: ReactNode;
  activeScale: GanttScale;
  hasToday: boolean;
  labels: GanttChartLabels;
  onScaleSelect: (scale: GanttScale) => void;
}

export function GanttToolbar(props: GanttToolbarProps) {
  const scaleOptions: ReadonlyArray<{ id: GanttScale; label: string }> = [
    { id: "day", label: props.labels.scaleDay },
    { id: "week", label: props.labels.scaleWeek },
    { id: "month", label: props.labels.scaleMonth },
  ];
  return (
    <header
      data-slot="gantt-toolbar"
      className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <GanttChartSquare className="size-4" aria-hidden="true" />
        </span>
        <p className="m-0 text-sm font-semibold tracking-tight text-foreground">{props.heading}</p>
        {props.hasToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            {props.labels.todayLine}
          </span>
        ) : null}
      </div>
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">{props.labels.scaleLegend}</legend>
        {scaleOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={opt.id === props.activeScale}
            onClick={() => props.onScaleSelect(opt.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              opt.id === props.activeScale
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

export interface GanttInspectorStripProps {
  task: GanttTask;
  labels: GanttChartLabels;
  formatDate: (date: Date, format: GanttDateFormat) => string;
  formatValue: (progress: number) => string;
  onClose: () => void;
}

function GanttInspectorMeta({
  task,
  formatDate,
}: {
  task: GanttTask;
  formatDate: (date: Date, format: GanttDateFormat) => string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <span className="font-mono tabular-nums">
        {formatDate(task.start, "short")} → {formatDate(task.end, "short")}
      </span>
      {task.assignee ? (
        <span className="inline-flex items-center gap-1">
          <User className="size-3.5" aria-hidden="true" />
          {task.assignee}
        </span>
      ) : null}
    </div>
  );
}

export function GanttInspectorStrip(p: GanttInspectorStripProps) {
  const { task, labels, formatDate, formatValue, onClose } = p;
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
              {task.milestone ? labels.milestone : labels.progress(formatValue(pct))}
            </span>
          </div>
          <GanttInspectorMeta task={task} formatDate={formatDate} />
          {task.note ? (
            <p className="m-0 text-xs leading-relaxed text-muted-foreground">{task.note}</p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={labels.closeInspector}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
