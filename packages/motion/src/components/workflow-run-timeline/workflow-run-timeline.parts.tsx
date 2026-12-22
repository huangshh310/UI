"use client";

import { cn } from "@matt-ui/utils";
import { clampPct, PHASE_COLOR } from "./workflow-run-timeline.model.js";
import type { WorkflowRun, WorkflowRunTimelineLabels } from "./workflow-run-timeline.types.js";

function RunTrackLabel({
  run,
  leftPct,
  labels,
}: {
  run: WorkflowRun;
  leftPct: number;
  labels: Pick<WorkflowRunTimelineLabels, "needsYou" | "failed">;
}) {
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
        <span className="shrink-0 rounded-md bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-warning ring-1 ring-warning/45">
          {labels.needsYou}
        </span>
      )}
      {run.failed && (
        <span className="shrink-0 rounded-md bg-destructive/12 px-1.5 py-0.5 text-[10.5px] font-medium text-destructive">
          {labels.failed}
        </span>
      )}
    </div>
  );
}

function PhaseLineItem({
  phase,
  trackStart,
  endBound,
}: {
  phase: WorkflowRun["phases"][number];
  trackStart: number;
  endBound: number;
}) {
  const pLeft = clampPct(phase.start, trackStart, endBound);
  const pWidth = Math.max(3, clampPct(phase.end, trackStart, endBound) - pLeft);
  const color = PHASE_COLOR[phase.kind];
  return (
    <span
      aria-hidden="true"
      style={{
        left: `${pLeft}%`,
        width: `${pWidth}%`,
        backgroundColor: phase.status === "waiting" ? "transparent" : color,
        borderColor: color,
      }}
      className={cn(
        "relative z-[1] absolute h-[2.5px] rounded-full",
        phase.status === "waiting" && "h-0 border-t-[2px] border-dashed",
      )}
    >
      <span
        style={{ backgroundColor: color }}
        className="absolute top-1/2 -left-[2px] size-[5px] -translate-y-1/2 rounded-full"
      />
    </span>
  );
}

function RunPhaseSpans({
  run,
  trackStart,
  trackEnd,
  now,
}: {
  run: WorkflowRun;
  trackStart: number;
  trackEnd: number;
  now: number;
}) {
  const endBound = Math.max(trackEnd, trackStart + 1);
  const liveFillPct =
    !run.upcoming && now > trackStart ? clampPct(Math.min(now, trackEnd), trackStart, endBound) : 0;
  const isLive = !run.upcoming && now > trackStart && now < trackEnd;
  const hatchBg =
    "repeating-linear-gradient(-45deg, color-mix(in oklab, var(--ui-context-file) 14%, transparent) 0 4px, transparent 4px 8px)";

  return (
    <>
      {liveFillPct > 0 && (
        <span
          aria-hidden="true"
          style={{ width: `${liveFillPct}%`, backgroundImage: hatchBg }}
          className="pointer-events-none absolute inset-y-0 left-0 rounded-l-full"
        />
      )}
      {run.phases.map((phase) => (
        <PhaseLineItem endBound={endBound} key={phase.id} phase={phase} trackStart={trackStart} />
      ))}
      {isLive && (
        <span
          aria-hidden="true"
          style={{ left: `${liveFillPct}%` }}
          className="pointer-events-none absolute top-1/2 z-[2] size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2px] border-commit-release bg-card shadow-2xs"
        />
      )}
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
  labels: Pick<WorkflowRunTimelineLabels, "needsYou" | "failed">;
  onOpen: () => void;
}) {
  const { run, from, to, now, selected, dimmed, labels, onOpen } = props;
  const starts = run.phases.map((p) => p.start);
  const ends = run.phases.map((p) => p.end);
  const trackStart = starts.length ? Math.min(...starts) : now;
  const trackEnd = run.until ?? (ends.length ? Math.max(...ends) : now);
  const leftPct = clampPct(trackStart, from, to);
  const widthPct = Math.max(8, clampPct(trackEnd, from, to) - leftPct);
  const ariaLabel = `${run.label}${run.subject ? ` ${run.subject}` : ""}${run.needsYou ? `，${labels.needsYou}` : ""}`;

  return (
    <div
      data-slot="workflow-run-timeline-row"
      className={cn("relative py-2.5 transition-opacity", dimmed && "opacity-40")}
    >
      <RunTrackLabel labels={labels} leftPct={leftPct} run={run} />
      <div className="relative h-5 w-full">
        <button
          type="button"
          aria-pressed={selected}
          aria-label={ariaLabel}
          onClick={onOpen}
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
          className={cn(
            "m-0 absolute inset-y-0 flex cursor-pointer appearance-none items-center overflow-hidden rounded-full border-0 bg-card/95 px-2 ring-1 ring-border/85 shadow-2xs",
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            run.upcoming && "border border-dashed border-border bg-muted/25 ring-0 shadow-none",
            selected && "ring-2 ring-trail-strong",
          )}
        >
          <RunPhaseSpans now={now} run={run} trackEnd={trackEnd} trackStart={trackStart} />
        </button>
      </div>
    </div>
  );
}
