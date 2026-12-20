"use client";

import { cn } from "@matt-ui/utils";
import type { WorkflowPhaseKind, WorkflowRun } from "./workflow-run-timeline.types.js";

export const PHASE_COLOR: Record<WorkflowPhaseKind, string> = {
  trigger: "var(--ui-muted-foreground)",
  lookup: "var(--ui-trail)",
  agent: "var(--ui-trail-strong)",
  approval: "var(--ui-conflict)",
  action: "var(--ui-kept)",
  wait: "var(--ui-context-file)",
  record: "var(--ui-context-tool)",
};

export const DEFAULT_PHASE_LABELS: Record<WorkflowPhaseKind, string> = {
  trigger: "触发",
  lookup: "检索",
  agent: "智能体",
  approval: "人工审批",
  action: "执行发送",
  wait: "等待回复",
  record: "写入记录",
};

export function clampPct(value: number, from: number, to: number): number {
  const span = Math.max(1, to - from);
  return Math.max(0, Math.min(100, ((value - from) / span) * 100));
}

export function formatShortDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

export function formatClock(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function buildDayTicks(
  from: number,
  to: number,
): { ts: number; pct: number; label: string }[] {
  const span = Math.max(1, to - from);
  const count = 4;
  return Array.from({ length: count }, (_, idx) => {
    const ts = from + (span * idx) / count;
    return { ts, pct: (idx / count) * 100, label: formatShortDate(ts) };
  });
}

function RunTrackLabel({ run, leftPct }: { run: WorkflowRun; leftPct: number }) {
  return (
    <div
      className="mb-1 flex items-center gap-2 text-xs"
      style={{ paddingLeft: `${Math.min(62, leftPct)}%` }}
    >
      <span
        className={cn(
          "font-semibold",
          run.upcoming ? "text-muted-foreground" : "text-card-foreground",
        )}
      >
        {run.label}
      </span>
      {run.subject && <span className="truncate text-muted-foreground">{run.subject}</span>}
      {run.needsYou && (
        <span className="shrink-0 rounded-md bg-warning/15 px-1.5 py-0.5 text-[10.5px] font-medium text-warning">
          待处理
        </span>
      )}
      {run.failed && (
        <span className="shrink-0 rounded-md bg-destructive/15 px-1.5 py-0.5 text-[10.5px] font-medium text-destructive">
          失败
        </span>
      )}
    </div>
  );
}

function RunPhaseSpans({
  run,
  trackStart,
  trackEnd,
}: {
  run: WorkflowRun;
  trackStart: number;
  trackEnd: number;
}) {
  const endBound = Math.max(trackEnd, trackStart + 1);
  return (
    <>
      {run.phases.map((phase) => {
        const pLeft = clampPct(phase.start, trackStart, endBound);
        const pWidth = Math.max(4, clampPct(phase.end, trackStart, endBound) - pLeft);
        const color = PHASE_COLOR[phase.kind];
        return (
          <span
            key={phase.id}
            aria-hidden="true"
            style={{
              left: `${pLeft}%`,
              width: `${pWidth}%`,
              backgroundColor: phase.status === "waiting" ? "transparent" : color,
              borderColor: color,
            }}
            className={cn(
              "absolute h-1.5 rounded-full",
              phase.status === "waiting" && "h-0 border-t-2 border-dashed",
            )}
          />
        );
      })}
    </>
  );
}

export function RunTrackRow(props: {
  run: WorkflowRun;
  from: number;
  to: number;
  now: number;
  selected: boolean;
  dimmed: boolean;
  onOpen: () => void;
}) {
  const { run, from, to, now, selected, dimmed, onOpen } = props;
  const starts = run.phases.map((p) => p.start);
  const ends = run.phases.map((p) => p.end);
  const trackStart = starts.length ? Math.min(...starts) : now;
  const trackEnd = run.until ?? (ends.length ? Math.max(...ends) : now);
  const leftPct = clampPct(trackStart, from, to);
  const widthPct = Math.max(8, clampPct(trackEnd, from, to) - leftPct);
  const ariaLabel = `${run.label}${run.subject ? ` ${run.subject}` : ""}${run.needsYou ? "，待处理" : ""}`;

  return (
    <div className={cn("relative py-2 transition-opacity", dimmed && "opacity-40")}>
      <RunTrackLabel leftPct={leftPct} run={run} />
      <div className="relative h-5 w-full">
        <button
          type="button"
          aria-pressed={selected}
          aria-label={ariaLabel}
          onClick={onOpen}
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
          className={cn(
            "m-0 absolute inset-y-0 flex cursor-pointer appearance-none items-center overflow-hidden rounded-full border-0 bg-card px-1.5 ring-1 ring-border shadow-2xs",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            run.upcoming && "border border-dashed border-border bg-muted/40 ring-0 shadow-none",
            selected && "ring-2 ring-trail-strong",
          )}
        >
          <RunPhaseSpans run={run} trackEnd={trackEnd} trackStart={trackStart} />
        </button>
      </div>
    </div>
  );
}
