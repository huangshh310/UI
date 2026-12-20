"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  buildDayTicks,
  clampPct,
  DEFAULT_PHASE_LABELS,
  formatClock,
  formatShortDate,
  PHASE_COLOR,
  RunTrackRow,
} from "./workflow-run-timeline.parts.js";
import type { WorkflowPhaseKind, WorkflowRunTimelineProps } from "./workflow-run-timeline.types.js";
import { wrtFrame, wrtPanel, wrtRoot } from "./workflow-run-timeline.variants.js";

const LEGEND_KINDS: readonly WorkflowPhaseKind[] = [
  "lookup",
  "agent",
  "approval",
  "action",
  "wait",
  "record",
];

function stripTimelineProps(raw: WorkflowRunTimelineProps) {
  const {
    runs: _r,
    from: _f,
    to: _t,
    now: _n,
    title: _ti,
    labels: _lb,
    onShift: _os,
    onOpen: _oo,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function TimelineFooter(props: {
  labels?: Partial<Record<WorkflowPhaseKind, string>>;
  from: number;
  to: number;
  onShift?: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
      <div className="flex flex-wrap items-center gap-3">
        {LEGEND_KINDS.map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: PHASE_COLOR[kind] }}
              className="inline-block h-2 w-2 rounded-full"
            />
            <span>{props.labels?.[kind] ?? DEFAULT_PHASE_LABELS[kind]}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1.5 tabular-nums">
        <span>
          {formatShortDate(props.from)} – {formatShortDate(props.to)}
        </span>
        {props.onShift && (
          <>
            <button
              type="button"
              aria-label="上一时间窗"
              onClick={() => props.onShift?.(-1)}
              className="m-0 inline-flex h-5 w-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-muted text-card-foreground hover:bg-muted/80"
            >
              <ChevronLeft size={12} />
            </button>
            <button
              type="button"
              aria-label="下一时间窗"
              onClick={() => props.onShift?.(1)}
              className="m-0 inline-flex h-5 w-5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-muted text-card-foreground hover:bg-muted/80"
            >
              <ChevronRight size={12} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

interface TimelineTracksProps {
  runs: WorkflowRunTimelineProps["runs"];
  from: number;
  to: number;
  now: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function TimelineHeaderTicks({
  from,
  to,
  now,
  nowPct,
}: {
  from: number;
  to: number;
  now: number;
  nowPct: number;
}) {
  const ticks = buildDayTicks(from, to);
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
        {formatClock(now)}
      </span>
    </div>
  );
}

function TimelineTracks({ runs, from, to, now, selectedId, onSelect }: TimelineTracksProps) {
  const nowPct = clampPct(now, from, to);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整多日时间轴
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative min-w-[36rem] pt-1">
        <TimelineHeaderTicks from={from} now={now} nowPct={nowPct} to={to} />
        <div className="relative">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="border-l border-dashed border-border/55 first:border-l-0" />
            ))}
          </div>
          <span
            aria-hidden="true"
            style={{ left: `${nowPct}%` }}
            className="pointer-events-none absolute inset-y-0 z-[1] w-[1.5px] bg-context-file/70"
          />
          {runs.map((run) => (
            <RunTrackRow
              key={run.id}
              run={run}
              from={from}
              to={to}
              now={now}
              selected={selectedId === run.id}
              dimmed={selectedId !== null && selectedId !== run.id}
              onOpen={() => onSelect(run.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkflowRunTimeline(raw: WorkflowRunTimelineProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const now = raw.now ?? Math.round((raw.from + raw.to) / 2);
  const activeCount = raw.runs.filter((r) => !r.upcoming).length;
  const upcomingCount = raw.runs.filter((r) => r.upcoming).length;

  return (
    <div
      {...stripTimelineProps(raw)}
      data-slot="workflow-run-timeline"
      data-surface={raw.surface ?? "clean"}
      className={cn(wrtRoot, raw.className)}
    >
      <div className={wrtFrame}>
        {raw.surface === "classic" && (
          <div className="flex items-center justify-between gap-2 px-2.5 pt-1.5 pb-2 text-xs">
            <span className="font-semibold text-card-foreground">
              {raw.title ?? "自动化工作流时间轴"}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {activeCount} 次运行 · {upcomingCount} 项计划
            </span>
          </div>
        )}
        <div className={wrtPanel}>
          <TimelineTracks
            from={raw.from}
            now={now}
            onSelect={(id) => {
              setSelectedId((cur) => (cur === id ? null : id));
              raw.onOpen?.(id);
            }}
            runs={raw.runs}
            selectedId={selectedId}
            to={raw.to}
          />
          <TimelineFooter labels={raw.labels} from={raw.from} to={raw.to} onShift={raw.onShift} />
        </div>
      </div>
    </div>
  );
}
