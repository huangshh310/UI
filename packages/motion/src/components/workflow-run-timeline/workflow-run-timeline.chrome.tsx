"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { buildDayTicks, PHASE_COLOR } from "./workflow-run-timeline.model.js";
import type {
  WorkflowPhaseKind,
  WorkflowRunTimelineLabels,
  WorkflowTimelineShiftDirection,
} from "./workflow-run-timeline.types.js";

const LEGEND_KINDS: readonly WorkflowPhaseKind[] = [
  "lookup",
  "agent",
  "approval",
  "action",
  "wait",
  "record",
];

export function TimelineHeader({
  titleId,
  title,
  summary,
}: {
  titleId: string;
  title: ReactNode;
  summary: string | null;
}) {
  return (
    <div
      data-slot="workflow-run-timeline-header"
      className="flex flex-wrap items-center justify-between gap-2 pb-2.5 text-xs group-data-[surface=classic]/wrt:px-2.5 group-data-[surface=classic]/wrt:pt-1.5 group-data-[surface=classic]/wrt:pb-2"
    >
      <span id={titleId} className="font-semibold text-card-foreground">
        {title}
      </span>
      {summary && <span className="text-muted-foreground tabular-nums">{summary}</span>}
    </div>
  );
}

function TimelineShiftButtons({
  labels,
  onShift,
}: {
  labels: Pick<WorkflowRunTimelineLabels, "previousWindow" | "nextWindow">;
  onShift: (dir: WorkflowTimelineShiftDirection) => void;
}) {
  const btnCls =
    "m-0 inline-flex h-5 w-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-muted text-card-foreground hover:bg-muted/80";
  return (
    <>
      <button
        type="button"
        aria-label={labels.previousWindow}
        onClick={() => onShift(-1)}
        className={btnCls}
      >
        <ChevronLeft size={12} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.nextWindow}
        onClick={() => onShift(1)}
        className={btnCls}
      >
        <ChevronRight size={12} aria-hidden="true" />
      </button>
    </>
  );
}

export function TimelineFooter(props: {
  labels: WorkflowRunTimelineLabels;
  from: number;
  to: number;
  formatDate: (timestamp: number) => string;
  onShift?: (dir: WorkflowTimelineShiftDirection) => void;
}) {
  return (
    <div
      data-slot="workflow-run-timeline-footer"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground"
    >
      <div className="flex flex-wrap items-center gap-3">
        {LEGEND_KINDS.map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: PHASE_COLOR[kind] }}
              className="inline-block h-2 w-2 rounded-full"
            />
            <span>{props.labels[kind]}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1.5 tabular-nums">
        <span>
          {props.formatDate(props.from)} – {props.formatDate(props.to)}
        </span>
        {props.onShift && <TimelineShiftButtons labels={props.labels} onShift={props.onShift} />}
      </div>
    </div>
  );
}

export function TimelineHeaderTicks({
  from,
  to,
  now,
  nowPct,
  formatDate,
  formatTime,
}: {
  from: number;
  to: number;
  now: number;
  nowPct: number;
  formatDate: (timestamp: number) => string;
  formatTime: (timestamp: number) => string;
}) {
  const ticks = useMemo(() => buildDayTicks(from, to, formatDate), [from, to, formatDate]);
  return (
    <div
      aria-hidden="true"
      className="relative mb-3 grid grid-cols-4 border-b border-border/60 pb-2 text-[11px] font-medium text-muted-foreground tabular-nums"
    >
      {ticks.map((t) => (
        <div key={t.ts} className="flex flex-col gap-0.5">
          <span className="font-semibold text-card-foreground">{t.label}</span>
          <span className="flex items-center justify-between pr-6 text-[10px] text-muted-foreground">
            <span>00:00</span>
            <span>12:00</span>
          </span>
        </div>
      ))}
      <span
        style={{ left: `${nowPct}%` }}
        className="absolute -bottom-2.5 z-[3] -translate-x-1/2 rounded-full bg-foreground px-2 py-0.5 text-[10px] font-semibold text-background shadow-2xs"
      >
        {formatTime(now)}
      </span>
    </div>
  );
}
