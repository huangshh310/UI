// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ComponentProps, useState } from "react";

export const wrtRoot = "group/wrt w-full font-sans text-card-foreground";

export const wrtFrame = [
  "overflow-hidden rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/wrt:rounded-[18px] group-data-[surface=classic]/wrt:bg-muted/80 group-data-[surface=classic]/wrt:p-1.5",
].join(" ");

export const wrtPanel = [
  "flex flex-col gap-3",
  "group-data-[surface=classic]/wrt:rounded-xl group-data-[surface=classic]/wrt:bg-card group-data-[surface=classic]/wrt:p-3 group-data-[surface=classic]/wrt:ring-1 group-data-[surface=classic]/wrt:ring-border/80",
].join(" ");
export type WorkflowTimelineSurface = "clean" | "classic";
export type WorkflowPhaseKind =
  "trigger" | "lookup" | "agent" | "approval" | "action" | "wait" | "record";

export interface WorkflowPhase {
  id: string;
  kind: WorkflowPhaseKind;
  label: string;
  start: number;
  end: number;
  status?: "done" | "running" | "waiting" | "failed";
}

export interface WorkflowRun {
  id: string;
  label: string;
  subject?: string;
  phases: readonly WorkflowPhase[];
  needsYou?: boolean;
  upcoming?: boolean;
  failed?: boolean;
  until?: number;
}

export interface WorkflowRunTimelineProps extends Omit<ComponentProps<"div">, "children"> {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now?: number;
  title?: string;
  labels?: Partial<Record<WorkflowPhaseKind, string>>;
  onShift?: (dir: -1 | 1) => void;
  onOpen?: (id: string) => void;
  surface?: WorkflowTimelineSurface;
}
const PHASE_COLOR: Record<WorkflowPhaseKind, string> = {
  trigger: "var(--ui-muted-foreground)",
  lookup: "var(--ui-trail)",
  agent: "var(--ui-trail-strong)",
  approval: "var(--ui-conflict)",
  action: "var(--ui-kept)",
  wait: "var(--ui-context-file)",
  record: "var(--ui-context-tool)",
};

const DEFAULT_PHASE_LABELS: Record<WorkflowPhaseKind, string> = {
  trigger: "触发",
  lookup: "检索",
  agent: "智能体",
  approval: "人工审批",
  action: "执行发送",
  wait: "等待回复",
  record: "写入记录",
};

function clampPct(value: number, from: number, to: number): number {
  const span = Math.max(1, to - from);
  return Math.max(0, Math.min(100, ((value - from) / span) * 100));
}

function formatShortDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

function formatClock(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function buildDayTicks(from: number, to: number): { ts: number; pct: number; label: string }[] {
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
        <span className="shrink-0 rounded-md bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-warning ring-1 ring-warning/45">
          待处理
        </span>
      )}
      {run.failed && (
        <span className="shrink-0 rounded-md bg-destructive/12 px-1.5 py-0.5 text-[10.5px] font-medium text-destructive">
          失败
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

function RunTrackRow(props: {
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
    <div className={cn("relative py-2.5 transition-opacity", dimmed && "opacity-40")}>
      <RunTrackLabel leftPct={leftPct} run={run} />
      <div className="relative h-5 w-full">
        <button
          type="button"
          aria-pressed={selected}
          aria-label={ariaLabel}
          onClick={onOpen}
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
          className={cn(
            "m-0 absolute inset-y-0 flex cursor-pointer appearance-none items-center overflow-hidden rounded-full border-0 bg-card/95 px-2 ring-1 ring-border/85 shadow-2xs",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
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
