// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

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
export type WorkflowTimelineShiftDirection = -1 | 1;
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

export interface WorkflowRunTimelineData {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now?: number;
}

export interface WorkflowRunTimelineLabels extends DataStateLabels {
  title: string;
  summary: (activeCount: number, upcomingCount: number) => string;
  previousWindow: string;
  nextWindow: string;
  needsYou: string;
  failed: string;
  trigger: string;
  lookup: string;
  agent: string;
  approval: string;
  action: string;
  wait: string;
  record: string;
}

export interface WorkflowRunTimelineBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  selectedRunId?: string | null;
  defaultSelectedRunId?: string | null;
  onSelectedRunIdChange?: (id: string | null) => void;
  onShift?: (dir: WorkflowTimelineShiftDirection) => void;
  onOpen?: (run: WorkflowRun) => void;
  formatDate?: (timestamp: number) => string;
  formatTime?: (timestamp: number) => string;
  labels?: Partial<WorkflowRunTimelineLabels>;
  surface?: WorkflowTimelineSurface;
}

export type WorkflowRunTimelineProps<TSource = WorkflowRunTimelineData> =
  WorkflowRunTimelineBaseProps & DataSourceProps<WorkflowRunTimelineData, TSource>;
const LEGEND_KINDS: readonly WorkflowPhaseKind[] = [
  "lookup",
  "agent",
  "approval",
  "action",
  "wait",
  "record",
];

function TimelineHeader({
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

function TimelineFooter(props: {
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

function TimelineHeaderTicks({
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
export const PHASE_COLOR: Record<WorkflowPhaseKind, string> = {
  trigger: "var(--ui-muted-foreground)",
  lookup: "var(--ui-trail)",
  agent: "var(--ui-trail-strong)",
  approval: "var(--ui-conflict)",
  action: "var(--ui-kept)",
  wait: "var(--ui-context-file)",
  record: "var(--ui-context-tool)",
};

export const DEFAULT_WORKFLOW_TIMELINE_LABELS: WorkflowRunTimelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "自动化工作流时间轴",
  summary: (activeCount, upcomingCount) => `${activeCount} 次运行 · ${upcomingCount} 项计划`,
  previousWindow: "上一时间窗",
  nextWindow: "下一时间窗",
  needsYou: "待处理",
  failed: "失败",
  trigger: "触发",
  lookup: "检索",
  agent: "智能体",
  approval: "人工审批",
  action: "执行发送",
  wait: "等待回复",
  record: "写入记录",
};

const shortDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});

export function clampPct(value: number, from: number, to: number): number {
  const span = Math.max(1, to - from);
  return Math.max(0, Math.min(100, ((value - from) / span) * 100));
}

export function defaultFormatTimelineDate(ms: number): string {
  return shortDateFormatter.format(new Date(ms));
}

export function defaultFormatTimelineClock(ms: number): string {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function buildDayTicks(
  from: number,
  to: number,
  formatDate: (timestamp: number) => string,
): { ts: number; pct: number; label: string }[] {
  const span = Math.max(1, to - from);
  const count = 4;
  return Array.from({ length: count }, (_, idx) => {
    const ts = from + (span * idx) / count;
    return { ts, pct: (idx / count) * 100, label: formatDate(ts) };
  });
}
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

function RunTrackRow(props: {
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
function stripTimelineProps<TSource>(raw: WorkflowRunTimelineProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _ti,
    selectedRunId: _sr,
    defaultSelectedRunId: _dsr,
    onSelectedRunIdChange: _osr,
    labels: _lb,
    formatDate: _fd,
    formatTime: _ft,
    onShift: _os,
    onOpen: _oo,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface TimelineTracksProps {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now: number;
  selectedId: string | null;
  labels: WorkflowRunTimelineLabels;
  formatDate: (timestamp: number) => string;
  formatTime: (timestamp: number) => string;
  onSelect: (run: WorkflowRun) => void;
}

function TimelineTracks(p: TimelineTracksProps) {
  const nowPct = clampPct(p.now, p.from, p.to);
  return (
    <div
      data-slot="workflow-run-timeline-tracks"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整多日时间轴
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative min-w-[36rem] pt-1">
        <TimelineHeaderTicks
          formatDate={p.formatDate}
          formatTime={p.formatTime}
          from={p.from}
          now={p.now}
          nowPct={nowPct}
          to={p.to}
        />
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
          {p.runs.map((run) => (
            <RunTrackRow
              key={run.id}
              run={run}
              from={p.from}
              to={p.to}
              now={p.now}
              labels={p.labels}
              selected={p.selectedId === run.id}
              dimmed={p.selectedId !== null && p.selectedId !== run.id}
              onOpen={() => p.onSelect(run)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function useSelectedRun({
  selectedRunId,
  defaultSelectedRunId,
  onSelectedRunIdChange,
  onOpen,
}: Pick<
  WorkflowRunTimelineBaseProps,
  "selectedRunId" | "defaultSelectedRunId" | "onSelectedRunIdChange" | "onOpen"
>) {
  const [innerId, setInnerId] = useState<string | null>(defaultSelectedRunId ?? null);
  const currentId = selectedRunId !== undefined ? selectedRunId : innerId;
  const selectRun = (run: WorkflowRun) => {
    const nextId = currentId === run.id ? null : run.id;
    if (selectedRunId === undefined) setInnerId(nextId);
    onSelectedRunIdChange?.(nextId);
    onOpen?.(run);
  };
  return { currentId, selectRun };
}

interface TimelineBodyProps {
  raw: WorkflowRunTimelineBaseProps;
  data: WorkflowRunTimelineData | undefined;
  status: DataStatus;
  labels: WorkflowRunTimelineLabels;
  selectedId: string | null;
  onSelectRun: (run: WorkflowRun) => void;
}

function TimelineBody(p: TimelineBodyProps) {
  const formatDate = p.raw.formatDate ?? defaultFormatTimelineDate;
  const formatTime = p.raw.formatTime ?? defaultFormatTimelineClock;
  return (
    <div data-slot="workflow-run-timeline-body" className={wrtPanel}>
      <DataState
        status={p.status}
        error={p.raw.error}
        onRetry={p.raw.onRetry}
        loadingState={p.raw.loadingState}
        emptyState={p.raw.emptyState}
        errorState={p.raw.errorState}
        labels={p.labels}
        skeletonRows={3}
      >
        {p.data && (
          <>
            <TimelineTracks
              formatDate={formatDate}
              formatTime={formatTime}
              from={p.data.from}
              labels={p.labels}
              now={p.data.now ?? Math.round((p.data.from + p.data.to) / 2)}
              onSelect={p.onSelectRun}
              runs={p.data.runs}
              selectedId={p.selectedId}
              to={p.data.to}
            />
            <TimelineFooter
              formatDate={formatDate}
              from={p.data.from}
              labels={p.labels}
              onShift={p.raw.onShift}
              to={p.data.to}
            />
          </>
        )}
      </DataState>
    </div>
  );
}

export function WorkflowRunTimeline<TSource = WorkflowRunTimelineData>(
  raw: WorkflowRunTimelineProps<TSource>,
) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.runs.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_WORKFLOW_TIMELINE_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();
  const { currentId, selectRun } = useSelectedRun(raw);
  const summary = useMemo(() => {
    if (status !== "success" || !data) return null;
    const active = data.runs.filter((r) => !r.upcoming).length;
    const upcoming = data.runs.filter((r) => r.upcoming).length;
    return labels.summary(active, upcoming);
  }, [status, data, labels]);

  return (
    <article
      {...stripTimelineProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="workflow-run-timeline"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(wrtRoot, raw.className)}
    >
      <div className={wrtFrame}>
        <TimelineHeader titleId={titleId} title={raw.title ?? labels.title} summary={summary} />
        <TimelineBody
          data={data}
          labels={labels}
          onSelectRun={selectRun}
          raw={raw}
          selectedId={currentId}
          status={status}
        />
      </div>
    </article>
  );
}
