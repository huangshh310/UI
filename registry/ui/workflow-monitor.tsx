// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Hand, Lock, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const wmRootClass = (surface: WorkflowMonitorSurface, className?: string): string =>
  cn(
    "@container/wm relative box-border flex w-full max-w-[720px] min-w-0 flex-col overflow-hidden rounded-[14px] bg-card text-[13px] leading-5 text-foreground antialiased",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    className,
  );

export const wmStatusBadgeClass = (mode: MonitorControlMode): string => {
  const base =
    "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] leading-none font-medium";
  if (mode === "done") return `${base} bg-success-soft text-success`;
  if (mode === "you") return `${base} bg-secondary text-foreground ring-1 ring-border`;
  return `${base} bg-info-soft text-info`;
};

export const wmTakeoverBtnClass = (isYou: boolean): string =>
  cn(
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium shadow-sm transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    isYou
      ? "bg-primary text-primary-foreground hover:opacity-90"
      : "bg-card text-foreground ring-1 ring-border hover:bg-accent",
  );

export const wmPhaseDotColorClass = (kind: MonitorPhaseKind): string => {
  if (kind === "open") return "bg-palette-amber";
  if (kind === "click") return "bg-palette-red";
  if (kind === "type") return "bg-palette-purple";
  if (kind === "lookup") return "bg-palette-blue";
  if (kind === "wait") return "bg-palette-purple/75";
  if (kind === "you") return "bg-palette-orange";
  return "bg-palette-blue";
};
export type WorkflowMonitorSurface = "clean" | "classic";

export type MonitorControlMode = "working" | "you" | "done";

export type MonitorPhaseKind = "open" | "agent" | "click" | "type" | "lookup" | "wait" | "you";

export interface MonitorPhaseItem {
  id: string;
  kind: MonitorPhaseKind;
  label: string;
  detail?: string;
  start: number;
  end: number;
}

export interface MonitorPageRun {
  id: string;
  title: string;
  path: string;
  status: "working" | "done" | "needs-you";
  start: number;
  end: number;
  phases: readonly MonitorPhaseItem[];
}

export interface MonitorPageField {
  label: string;
  value: string;
  badge?: boolean;
}

export interface MonitorBrowserPage {
  heading: string;
  subtitle?: string;
  fields?: readonly MonitorPageField[];
  activeField?: string;
  primaryCta?: string;
  draftName?: string;
  draftBadge?: string;
  draftGreeting?: string;
  draftAliasLabel?: string;
  draftAliasValue?: string;
}

export interface MonitorCursorState {
  x: number;
  y: number;
  clicking?: boolean;
}

export interface MonitorStageFrame {
  at: number;
  url?: string;
  cursor?: MonitorCursorState;
  page?: MonitorBrowserPage;
}

export interface MonitorAgentConfig {
  name: string;
  model: string;
  url: string;
  cursor?: MonitorCursorState;
  control?: MonitorControlMode;
  page?: MonitorBrowserPage;
  children?: ReactNode;
}

export interface WorkflowMonitorData {
  title?: string;
  agent: MonitorAgentConfig;
  runs: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from: number;
  to: number;
  now?: number;
}

export interface WorkflowMonitorLabels extends DataStateLabels {
  regionLabel: string;
  statusWorking: string;
  statusYou: string;
  statusDone: string;
  takeOver: string;
  handBack: string;
  needsYou: string;
  agentSpanLabel: string;
  youSpanLabel: string;
  prevRangeLabel: string;
  nextRangeLabel: string;
  phaseLabels: Record<MonitorPhaseKind, string>;
}

export interface WorkflowMonitorBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: WorkflowMonitorSurface;
  title?: string;
  agent?: MonitorAgentConfig;
  runs?: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from?: number;
  to?: number;
  now?: number;
  live?: boolean;
  loop?: boolean;
  speed?: number;
  control?: MonitorControlMode;
  defaultControl?: MonitorControlMode;
  onControlChange?: (next: MonitorControlMode) => void;
  selectedRunId?: string | null;
  defaultSelectedRunId?: string | null;
  onOpen?: (id: string) => void;
  onShift?: (dir: -1 | 1) => void;
  label?: string;
  labels?: Partial<WorkflowMonitorLabels>;
}

export type WorkflowMonitorProps<TSource = WorkflowMonitorData> = WorkflowMonitorBaseProps &
  DataSourceProps<WorkflowMonitorData, TSource>;
const TICK_MS = 100;
const HOLD_DONE_MS = 1_800;

interface WmLiveClockOptions {
  enabled: boolean;
  paused: boolean;
  from: number;
  to: number;
  initialNow: number;
  loop: boolean;
  speed: number;
}

function useWorkflowLiveClock(opt: WmLiveClockOptions): number {
  const [clock, setClock] = useState<number>(opt.initialNow);
  const holdRef = useRef(0);

  useEffect(() => {
    if (!opt.enabled || opt.paused) return;
    const step = Math.max(20, Math.round(TICK_MS * opt.speed));
    const timer = window.setInterval(() => {
      setClock((prev) => {
        const cur = prev < opt.from || prev > opt.to ? opt.initialNow : prev;
        if (cur < opt.to) return Math.min(opt.to, cur + step);
        if (!opt.loop) return opt.to;
        holdRef.current += TICK_MS;
        if (holdRef.current < HOLD_DONE_MS) return opt.to;
        holdRef.current = 0;
        return opt.from;
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [opt.enabled, opt.paused, opt.from, opt.to, opt.initialNow, opt.loop, opt.speed]);

  return opt.enabled ? clock : opt.initialNow;
}

function resolveWmFrameAtClock(
  frames: readonly MonitorStageFrame[] | undefined,
  clock: number,
): MonitorStageFrame | undefined {
  if (!frames || frames.length === 0) return undefined;
  let picked = frames[0];
  for (const frame of frames) {
    if (frame.at <= clock) picked = frame;
  }
  return picked;
}

function projectWmRunsAtClock(runs: readonly MonitorPageRun[], clock: number): MonitorPageRun[] {
  const out: MonitorPageRun[] = [];
  for (const run of runs) {
    if (run.start > clock) continue;
    const inFlight = clock < run.end;
    const nextStatus = inFlight ? "working" : run.status === "working" ? "done" : run.status;
    out.push({
      ...run,
      end: Math.min(run.end, Math.max(run.start + 120, clock)),
      status: nextStatus,
      phases: run.phases.filter((ph) => ph.start <= clock),
    });
  }
  return out;
}

function computeWmMaxRunEnd(runs: readonly MonitorPageRun[], fallback: number): number {
  let maxEnd = fallback;
  for (const run of runs) {
    if (run.end > maxEnd) maxEnd = run.end;
  }
  return maxEnd;
}

function projectWmAgentAtClock(
  agent: MonitorAgentConfig | undefined,
  frames: readonly MonitorStageFrame[] | undefined,
  clock: number,
): MonitorAgentConfig | undefined {
  if (!agent) return undefined;
  const frame = resolveWmFrameAtClock(frames, clock);
  if (!frame) return agent;
  return {
    ...agent,
    url: frame.url ?? agent.url,
    cursor: frame.cursor ?? agent.cursor,
    page: frame.page ?? agent.page,
  };
}

function resolveWmLiveControl(
  control: MonitorControlMode,
  runs: readonly MonitorPageRun[],
  clock: number,
  isLive: boolean,
): MonitorControlMode {
  if (!isLive || control === "you") return control;
  const maxEnd = computeWmMaxRunEnd(runs, clock);
  return clock >= maxEnd && runs.length > 0 ? "done" : "working";
}
const WM_PIXEL_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

const DEFAULT_WORKFLOW_MONITOR_LABELS: WorkflowMonitorLabels = {
  loading: "正在加载工作流监控视口…",
  empty: "暂无运行中的页面记录",
  error: "工作流监控数据加载失败",
  retry: "重试",
  regionLabel: "工作流运行监控",
  statusWorking: "工作中",
  statusYou: "已由你接管",
  statusDone: "已完成",
  takeOver: "接管控制",
  handBack: "交还智能体",
  needsYou: "需你处理",
  agentSpanLabel: "智能体",
  youSpanLabel: "人工接管",
  prevRangeLabel: "上一时间段",
  nextRangeLabel: "下一时间段",
  phaseLabels: {
    open: "打开",
    agent: "智能体",
    click: "点击",
    type: "输入",
    lookup: "检索",
    wait: "等待",
    you: "人工接管",
  },
};

const padTwo = (n: number): string => String(n).padStart(2, "0");

const formatWmClock = (ms: number): string => {
  const d = new Date(ms);
  return `${padTwo(d.getUTCHours())}:${padTwo(d.getUTCMinutes())}:${padTwo(d.getUTCSeconds())}`;
};

const formatWmSec = (ms: number): string => {
  const sec = Math.max(0, Math.round(ms / 1000));
  return `${sec}s`;
};

const wmPercent = (ts: number, from: number, to: number): number => {
  const span = Math.max(1, to - from);
  return Math.min(100, Math.max(0, ((ts - from) / span) * 100));
};

const buildWmTicks = (from: number, to: number, count = 7): number[] => {
  const span = Math.max(1, to - from);
  const step = span / Math.max(1, count - 1);
  return Array.from({ length: count }, (_, idx) => Math.round(from + idx * step));
};

const collectUsedPhaseKinds = (
  runs: readonly MonitorPageRun[],
  control: MonitorControlMode,
): MonitorPhaseKind[] => {
  const order: readonly MonitorPhaseKind[] = [
    "open",
    "agent",
    "click",
    "type",
    "lookup",
    "wait",
    "you",
  ];
  const present = new Set<MonitorPhaseKind>();
  for (const run of runs) {
    for (const ph of run.phases) present.add(ph.kind);
  }
  if (control === "you") present.add("you");
  return order.filter((k) => present.has(k));
};
function WmTimeAxis({
  ticks,
  from,
  to,
  now,
}: {
  ticks: readonly number[];
  from: number;
  to: number;
  now: number;
}) {
  const nowPct = wmPercent(now, from, to);
  return (
    <div className="relative mb-3 flex h-8 items-center justify-between border-b border-border/50 text-[11px] text-muted-foreground tabular-nums select-none">
      {ticks.map((ts) => (
        <span key={ts}>{formatWmClock(ts)}</span>
      ))}
      <span
        data-wm-now-chip=""
        style={{ left: `${Math.min(92, Math.max(8, nowPct))}%` }}
        className="pointer-events-none absolute top-0.5 z-10 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-[11px] leading-4 font-medium text-background shadow-xs transition-[left] duration-150 ease-linear motion-reduce:transition-none"
      >
        {formatWmClock(now)}
      </span>
    </div>
  );
}

function WmTimelineGrid({ nowPct }: { nowPct: number }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="border-l border-dashed border-border/55 first:border-l-0" />
        ))}
      </div>
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute inset-y-0 w-px bg-palette-purple/45 transition-[left] duration-150 ease-linear motion-reduce:transition-none"
      />
    </>
  );
}

function WmRangeShiftButtons({
  labels,
  onShift,
}: {
  labels: WorkflowMonitorLabels;
  onShift: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label={labels.prevRangeLabel}
        onClick={() => onShift(-1)}
        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <ChevronLeft size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.nextRangeLabel}
        onClick={() => onShift(1)}
        className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <ChevronRight size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

function WmTimelineFooter({
  usedKinds,
  from,
  to,
  labels,
  onShift,
}: {
  usedKinds: readonly MonitorPhaseKind[];
  from: number;
  to: number;
  labels: WorkflowMonitorLabels;
  onShift?: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[11.5px] leading-4 text-muted-foreground">
      <div data-wm-legend="" className="flex flex-wrap items-center gap-3">
        {usedKinds.map((kind) => (
          <span key={kind} data-legend-kind={kind} className="inline-flex items-center gap-1.5">
            {kind === "agent" ? (
              <WmAgentPixelMark busy={false} reducedMotion />
            ) : (
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", wmPhaseDotColorClass(kind))}
              />
            )}
            <span>{labels.phaseLabels[kind]}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1.5 tabular-nums">
        <span>
          {formatWmClock(from)} – {formatWmClock(to)}
        </span>
        {onShift ? <WmRangeShiftButtons labels={labels} onShift={onShift} /> : null}
      </div>
    </div>
  );
}
export { WmAgentPixelMark };

function WmStatusPill({
  mode,
  reducedMotion,
  labels,
}: {
  mode: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
}) {
  if (mode === "done") {
    return (
      <span aria-live="polite" data-wm-state="done" className={wmStatusBadgeClass("done")}>
        <Check size={11} strokeWidth={2.3} aria-hidden="true" />
        <span>{labels.statusDone}</span>
      </span>
    );
  }
  if (mode === "you") {
    return (
      <span aria-live="polite" data-wm-state="you" className={wmStatusBadgeClass("you")}>
        <Hand size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusYou}</span>
      </span>
    );
  }
  return (
    <span aria-live="polite" data-wm-state="working" className={wmStatusBadgeClass("working")}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-2.5 rounded-full border-[1.5px] border-info/30 border-t-info",
          !reducedMotion && "animate-spin",
        )}
      />
      <span>{labels.statusWorking}</span>
    </span>
  );
}

const cursorMotionTransition = (reducedMotion: boolean) =>
  reducedMotion
    ? { duration: 0 }
    : {
        left: { type: "spring" as const, stiffness: 190, damping: 24 },
        top: { type: "spring" as const, stiffness: 190, damping: 24 },
        scale: { duration: 0.16 },
        opacity: { duration: 0.25 },
      };

function WmCursorRipple({ show, rippleKey }: { show: boolean; rippleKey: string }) {
  if (!show) return null;
  return (
    <motion.span
      key={rippleKey}
      initial={{ scale: 0.4, opacity: 0.75 }}
      animate={{ scale: 2.3, opacity: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="absolute -top-1.5 -left-1.5 size-5 rounded-full border-2 border-palette-pink"
    />
  );
}

function WmCursorPointerSvg() {
  return (
    <svg width="16" height="18" viewBox="0 0 16 18" fill="none" className="shrink-0 drop-shadow-xs">
      <path
        d="M2 1.5L14 10.2L8.4 11.2L6.2 16.5L2 1.5Z"
        fill="var(--ui-foreground)"
        stroke="var(--ui-card)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WmCursorFlag({
  name,
  cursor,
  parked,
  reducedMotion,
}: {
  name: string;
  cursor: MonitorCursorState;
  parked: boolean;
  reducedMotion: boolean;
}) {
  const left = parked ? 8 : cursor.x;
  const top = parked ? 82 : cursor.y;
  const clicking = Boolean(cursor.clicking) && !parked;

  return (
    <motion.div
      aria-hidden="true"
      data-wm-cursor=""
      data-parked={parked ? "true" : undefined}
      data-clicking={clicking ? "true" : undefined}
      animate={{
        left: `${left}%`,
        top: `${top}%`,
        opacity: parked ? 0.35 : 1,
        scale: clicking && !reducedMotion ? 0.86 : 1,
      }}
      transition={cursorMotionTransition(reducedMotion)}
      className="pointer-events-none absolute z-10 flex items-start gap-1"
    >
      <WmCursorRipple show={clicking && !reducedMotion} rippleKey={`${left}-${top}`} />
      <WmCursorPointerSvg />
      <span className="mt-3 rounded-[9px] bg-foreground px-2.5 py-1 text-[11.5px] leading-4 font-medium whitespace-nowrap text-background shadow-sm">
        {name}
      </span>
    </motion.div>
  );
}

interface WmBrowserStageProps {
  agent: MonitorAgentConfig;
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onToggleControl: () => void;
}

function WmBrowserChromeBar({ url }: { url: string }) {
  return (
    <div className="grid h-6 grid-cols-[44px_minmax(0,1fr)_44px] items-center border-b border-border/70 bg-secondary/75 px-2.5">
      <div aria-hidden="true" className="flex items-center gap-1">
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
        <span className="size-2 rounded-full bg-foreground/15" />
      </div>
      <div className="mx-auto flex h-4 max-w-[260px] items-center gap-1 rounded-[4px] bg-card px-2 text-[10px] leading-none text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Lock size={9} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{url}</span>
      </div>
      <span aria-hidden="true" />
    </div>
  );
}

function WmStageHeader({
  agent,
  control,
  reducedMotion,
  labels,
}: {
  agent: WmBrowserStageProps["agent"];
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
}) {
  return (
    <div className="flex h-5 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <WmAgentPixelMark busy={control === "working"} reducedMotion={reducedMotion} />
        <span className="truncate text-[13px] font-medium text-foreground">{agent.name}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
          <Sparkles
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className="text-palette-orange"
          />
          <span>{agent.model}</span>
        </span>
      </div>
      <WmStatusPill mode={control} reducedMotion={reducedMotion} labels={labels} />
    </div>
  );
}

function WmBrowserStage(p: WmBrowserStageProps) {
  const isYou = p.control === "you";
  const cursor = p.agent.cursor ?? { x: 46, y: 78 };

  return (
    <div className="flex flex-col gap-3 p-3.5">
      <WmStageHeader
        agent={p.agent}
        control={p.control}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <div
        data-control={p.control}
        className="overflow-hidden rounded-md bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.05)]"
      >
        <WmBrowserChromeBar url={p.agent.url} />
        <div className="relative min-h-[280px] bg-card @[540px]/wm:aspect-[2/1]">
          {p.agent.children ? (
            p.agent.children
          ) : p.agent.page ? (
            <BuiltinBrowserCanvas page={p.agent.page} reducedMotion={p.reducedMotion} />
          ) : null}
          <WmCursorFlag
            name={p.agent.name}
            cursor={cursor}
            parked={isYou}
            reducedMotion={p.reducedMotion}
          />
          {p.control !== "done" ? (
            <div className="absolute right-4 bottom-4 z-20">
              <button
                type="button"
                data-wm-takeover=""
                onClick={p.onToggleControl}
                className={wmTakeoverBtnClass(isYou)}
              >
                <Hand size={13} strokeWidth={1.8} aria-hidden="true" />
                <span>{isYou ? p.labels.handBack : p.labels.takeOver}</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
function WmAgentPixelMark({ busy, reducedMotion }: { busy: boolean; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-wm-mark=""
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {WM_PIXEL_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.12;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.2, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

function BuiltinDraftPreview({ page }: { page: MonitorBrowserPage }) {
  return (
    <div className="flex flex-col justify-center bg-secondary/25 px-5 py-5">
      <div className="rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2">
          <WmAgentPixelMark busy={false} reducedMotion />
          <span className="truncate text-xs font-medium text-foreground">
            {page.draftName ?? "工作区智能助手"}
          </span>
          {page.draftBadge ? (
            <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {page.draftBadge}
            </span>
          ) : null}
        </div>
        {page.draftGreeting ? (
          <p className="m-0 mt-2.5 rounded-lg bg-secondary/60 px-2.5 py-2 text-[11.5px] leading-4 text-muted-foreground">
            {page.draftGreeting}
          </p>
        ) : null}
        {page.draftAliasValue ? (
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>{page.draftAliasLabel ?? "唤醒词"}</span>
            <span className="rounded bg-info-soft px-1.5 py-0.5 font-medium text-info">
              {page.draftAliasValue}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function WmPageFieldList({
  fields,
  activeField,
  reducedMotion,
}: {
  fields: NonNullable<MonitorBrowserPage["fields"]>;
  activeField?: string;
  reducedMotion: boolean;
}) {
  return (
    <dl className="m-0 mt-4 flex flex-col gap-1.5 text-xs">
      {fields.map((f) => {
        const active = activeField === f.label;
        return (
          <div
            key={f.label}
            className={cn(
              "grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2 rounded-md px-2 py-1 transition-colors duration-200",
              active && "bg-info-soft/35 ring-1 ring-signal/55",
            )}
          >
            <dt className="m-0 truncate text-muted-foreground">{f.label}</dt>
            <dd className="m-0 flex items-center gap-0.5 truncate font-medium text-foreground">
              <span className="truncate">{f.value}</span>
              {active && !reducedMotion ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-[1.5px] shrink-0 animate-pulse bg-signal"
                />
              ) : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function BuiltinBrowserCanvas({
  page,
  reducedMotion,
}: {
  page: MonitorBrowserPage;
  reducedMotion: boolean;
}) {
  return (
    <div className="grid h-full grid-cols-1 divide-y divide-border/60 @[540px]/wm:grid-cols-[1.28fr_0.92fr] @[540px]/wm:divide-x @[540px]/wm:divide-y-0">
      <motion.div
        key={page.heading}
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-center px-6 py-5"
      >
        <div className="mb-2 flex items-center justify-center gap-1" aria-hidden="true">
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
        </div>
        <h3 className="m-0 text-center text-base leading-6 font-semibold tracking-tight text-foreground">
          {page.heading}
        </h3>
        {page.subtitle ? (
          <p className="m-0 mt-1 text-center text-xs text-muted-foreground">{page.subtitle}</p>
        ) : null}
        {page.fields && page.fields.length > 0 ? (
          <WmPageFieldList
            fields={page.fields}
            activeField={page.activeField}
            reducedMotion={reducedMotion}
          />
        ) : null}
        {page.primaryCta ? (
          <div className="mt-4 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground">
            <span>{page.primaryCta}</span>
            <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
          </div>
        ) : null}
      </motion.div>
      <BuiltinDraftPreview page={page} />
    </div>
  );
}
interface WmTrackPillProps {
  run: MonitorPageRun;
  leftPct: number;
  widthPct: number;
  lineColor: string;
  isLive: boolean;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  onClose: () => void;
}

function WmPhaseDot({
  dotPct,
  kind,
  reducedMotion,
}: {
  dotPct: number;
  kind: MonitorPageRun["phases"][number]["kind"];
  reducedMotion: boolean;
}) {
  return (
    <motion.span
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      style={{ left: `${dotPct}%` }}
      className={cn(
        "pointer-events-none absolute top-1/2 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-[1.5px] ring-card",
        wmPhaseDotColorClass(kind),
      )}
    />
  );
}

function WmTrackPillButton(p: WmTrackPillProps) {
  const span = Math.max(1, p.run.end - p.run.start);
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape" && p.selected) {
      event.preventDefault();
      p.onClose();
    }
  };

  return (
    <div className="relative h-5 w-full">
      <button
        type="button"
        aria-expanded={p.selected}
        aria-label={`${p.run.title} ${p.run.path}，${formatWmClock(p.run.start)} 至 ${formatWmClock(p.run.end)}`}
        onClick={p.onSelect}
        onKeyDown={onKeyDown}
        style={{ left: `${p.leftPct}%`, width: `${Math.min(100 - p.leftPct, p.widthPct)}%` }}
        className={cn(
          "absolute top-0 flex h-[18px] min-w-5 cursor-pointer items-center rounded-full border-0 bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-[width,box-shadow] duration-150 ease-linear motion-reduce:transition-none",
          "hover:shadow-[0_0_0_1px_var(--ui-border-strong),0_2px_4px_rgba(0,0,0,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          p.selected && "ring-1 ring-signal",
        )}
      >
        <span aria-hidden="true" className={cn("h-[1.5px] w-full rounded-full", p.lineColor)} />
        {p.run.phases.map((ph) => (
          <WmPhaseDot
            key={ph.id}
            kind={ph.kind}
            reducedMotion={p.reducedMotion}
            dotPct={Math.min(96, Math.max(4, ((ph.start - p.run.start) / span) * 100))}
          />
        ))}
        {p.isLive && !p.reducedMotion ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-1 size-1.5 -translate-y-1/2 animate-pulse rounded-full bg-palette-pink"
          />
        ) : null}
      </button>
    </div>
  );
}

interface WmRunTrackRowProps {
  run: MonitorPageRun;
  from: number;
  to: number;
  control: MonitorControlMode;
  selected: boolean;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onSelect: () => void;
  onClose: () => void;
}

const resolveTrackTone = (run: MonitorPageRun, control: MonitorControlMode) => {
  const isNeedsYou = run.status === "needs-you" || (run.status === "working" && control === "you");
  const isLive = run.status === "working" && control === "working";
  return {
    isNeedsYou,
    isLive,
    lineColor: isNeedsYou ? "bg-palette-orange" : isLive ? "bg-palette-pink" : "bg-foreground/45",
  };
};

function WmRunRowHeader({
  run,
  leftPct,
  isNeedsYou,
  needsYouLabel,
}: {
  run: MonitorPageRun;
  leftPct: number;
  isNeedsYou: boolean;
  needsYouLabel: string;
}) {
  return (
    <div
      style={{ paddingLeft: `${Math.min(72, leftPct)}%` }}
      className="mb-1 flex items-center gap-1.5 text-xs leading-4"
    >
      <span className="font-medium text-foreground">{run.title}</span>
      <span className="truncate text-muted-foreground">{run.path}</span>
      {isNeedsYou ? (
        <span
          data-wm-needs-you=""
          className="rounded bg-warning-soft px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-warning"
        >
          {needsYouLabel}
        </span>
      ) : null}
    </div>
  );
}

function WmRunSpanCaption({
  leftPct,
  widthPct,
  isNeedsYou,
  labels,
}: {
  leftPct: number;
  widthPct: number;
  isNeedsYou: boolean;
  labels: WorkflowMonitorLabels;
}) {
  return (
    <div style={{ paddingLeft: `${Math.min(72, leftPct + widthPct / 2 - 4)}%` }}>
      <span
        className={cn(
          "text-[10.5px] leading-4",
          isNeedsYou ? "font-medium text-warning" : "text-muted-foreground",
        )}
      >
        {isNeedsYou ? labels.youSpanLabel : labels.agentSpanLabel}
      </span>
    </div>
  );
}

function WmRunTrackRow(p: WmRunTrackRowProps) {
  const leftPct = wmPercent(p.run.start, p.from, p.to);
  const widthPct = Math.max(6, wmPercent(p.run.end, p.from, p.to) - leftPct);
  const { isNeedsYou, isLive, lineColor } = resolveTrackTone(p.run, p.control);

  return (
    <motion.div
      data-wm-run={p.run.id}
      data-status={isNeedsYou ? "needs-you" : p.run.status}
      initial={p.reducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col"
    >
      <WmRunRowHeader
        run={p.run}
        leftPct={leftPct}
        isNeedsYou={isNeedsYou}
        needsYouLabel={p.labels.needsYou}
      />
      <WmTrackPillButton
        run={p.run}
        leftPct={leftPct}
        widthPct={widthPct}
        lineColor={lineColor}
        isLive={isLive}
        selected={p.selected}
        reducedMotion={p.reducedMotion}
        onSelect={p.onSelect}
        onClose={p.onClose}
      />
      <WmRunSpanCaption
        leftPct={leftPct}
        widthPct={widthPct}
        isNeedsYou={isNeedsYou}
        labels={p.labels}
      />
      {p.selected ? (
        <WmRunPopoverCard
          run={p.run}
          control={p.control}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onClose={p.onClose}
        />
      ) : null}
    </motion.div>
  );
}

interface WmTimelineSectionProps {
  runs: readonly MonitorPageRun[];
  from: number;
  to: number;
  now: number;
  control: MonitorControlMode;
  selectedRunId: string | null;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onSelectRun: (id: string) => void;
  onCloseRun: () => void;
  onShift?: (dir: -1 | 1) => void;
}

function WmTimelineSection(p: WmTimelineSectionProps) {
  const ticks = buildWmTicks(p.from, p.to, 7);
  const nowPct = wmPercent(p.now, p.from, p.to);
  const usedKinds = collectUsedPhaseKinds(p.runs, p.control);

  return (
    <div className="flex flex-col">
      <div className="mx-1.5 overflow-x-auto rounded-[10px] bg-secondary/45 px-6 py-3">
        <div className="relative min-w-[540px]">
          <WmTimeAxis ticks={ticks} from={p.from} to={p.to} now={p.now} />
          <div className="relative flex flex-col gap-3 pb-1">
            <WmTimelineGrid nowPct={nowPct} />
            {p.runs.map((run) => (
              <WmRunTrackRow
                key={run.id}
                run={run}
                from={p.from}
                to={p.to}
                control={p.control}
                selected={p.selectedRunId === run.id}
                reducedMotion={p.reducedMotion}
                labels={p.labels}
                onSelect={() => p.onSelectRun(run.id)}
                onClose={p.onCloseRun}
              />
            ))}
          </div>
        </div>
      </div>
      <WmTimelineFooter
        usedKinds={usedKinds}
        from={p.from}
        to={p.to}
        labels={p.labels}
        onShift={p.onShift}
      />
    </div>
  );
}
function WmPopoverHeader({
  run,
  isNeedsYou,
  statusText,
  onClose,
}: {
  run: MonitorPageRun;
  isNeedsYou: boolean;
  statusText: string;
  onClose: () => void;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/70 pb-1.5">
      <div className="min-w-0">
        <p className="m-0 truncate font-medium text-foreground">{run.title}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">{run.path}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[10.5px] font-medium",
            isNeedsYou
              ? "bg-warning-soft text-warning"
              : run.status === "done"
                ? "bg-success-soft text-success"
                : "bg-info-soft text-info",
          )}
        >
          {statusText}
        </span>
        <button
          type="button"
          aria-label="关闭明细"
          onClick={onClose}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function WmPopoverPhaseItem({
  phase,
  labels,
}: {
  phase: MonitorPageRun["phases"][number];
  labels: WorkflowMonitorLabels;
}) {
  return (
    <li className="flex items-center gap-2 text-[11.5px] leading-4">
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", wmPhaseDotColorClass(phase.kind))}
      />
      <span className="shrink-0 font-medium text-foreground">{labels.phaseLabels[phase.kind]}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        {phase.detail ?? phase.label}
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {formatWmSec(phase.end - phase.start)}
      </span>
    </li>
  );
}

function WmRunPopoverCard({
  run,
  control,
  reducedMotion,
  labels,
  onClose,
}: {
  run: MonitorPageRun;
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onClose: () => void;
}) {
  const isNeedsYou = run.status === "needs-you" || (run.status === "working" && control === "you");
  const statusText = isNeedsYou
    ? labels.needsYou
    : run.status === "done"
      ? labels.statusDone
      : labels.statusWorking;

  return (
    <motion.section
      aria-label={`${run.title} 相位明细`}
      data-wm-popover={run.id}
      initial={reducedMotion ? false : { opacity: 0, y: -5, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="mt-2 w-full max-w-[268px] rounded-[10px] bg-popover p-2.5 text-xs text-popover-foreground shadow-md ring-1 ring-border"
    >
      <WmPopoverHeader
        run={run}
        isNeedsYou={isNeedsYou}
        statusText={statusText}
        onClose={onClose}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {run.phases.map((ph) => (
          <WmPopoverPhaseItem key={ph.id} phase={ph} labels={labels} />
        ))}
      </ul>
    </motion.section>
  );
}
const pickWmSectionAttrs = (
  props: WorkflowMonitorProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    title: _ti,
    agent: _ag,
    runs: _rn,
    frames: _fm,
    from: _fr,
    to: _to,
    now: _nw,
    live: _lv,
    loop: _lp,
    speed: _sp,
    control: _ct,
    defaultControl: _dct,
    onControlChange: _occ,
    selectedRunId: _sri,
    defaultSelectedRunId: _dsri,
    onOpen: _oo,
    onShift: _os,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const mergeWmLabels = (overrides?: Partial<WorkflowMonitorLabels>): WorkflowMonitorLabels => ({
  ...DEFAULT_WORKFLOW_MONITOR_LABELS,
  ...overrides,
  phaseLabels: {
    ...DEFAULT_WORKFLOW_MONITOR_LABELS.phaseLabels,
    ...overrides?.phaseLabels,
  },
});

function useWorkflowMonitorControls(
  props: WorkflowMonitorProps<unknown>,
  agent?: MonitorAgentConfig,
) {
  const [innerControl, setInnerControl] = useState<MonitorControlMode>(
    props.defaultControl ?? agent?.control ?? "working",
  );
  const [innerRunId, setInnerRunId] = useState<string | null>(props.defaultSelectedRunId ?? null);

  const control = props.control ?? innerControl;
  const selectedRunId = props.selectedRunId !== undefined ? props.selectedRunId : innerRunId;

  const toggleControl = () => {
    const next: MonitorControlMode = control === "you" ? "working" : "you";
    if (props.control === undefined) setInnerControl(next);
    props.onControlChange?.(next);
  };
  const selectRun = (id: string) => {
    const next = selectedRunId === id ? null : id;
    if (props.selectedRunId === undefined) setInnerRunId(next);
    if (next) props.onOpen?.(next);
  };
  const closeRun = () => {
    if (props.selectedRunId === undefined) setInnerRunId(null);
  };

  return { control, selectedRunId, toggleControl, selectRun, closeRun };
}

interface ResolvedWmBundle {
  title?: string;
  agent?: MonitorAgentConfig;
  runs: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from: number;
  to: number;
  now: number;
  hasExplicitNow: boolean;
}

const resolveWmWindow = (
  props: WorkflowMonitorProps<unknown>,
  adapted: WorkflowMonitorData | undefined,
) => {
  const from = props.from ?? adapted?.from ?? 0;
  const to = props.to ?? adapted?.to ?? from + 13_000;
  const explicitNow = props.now ?? adapted?.now;
  return {
    from,
    to,
    now: explicitNow ?? Math.round((from + to) / 2),
    hasExplicitNow: explicitNow !== undefined,
  };
};

const resolveWmBundle = (
  props: WorkflowMonitorProps<unknown>,
  adapted: WorkflowMonitorData | undefined,
): ResolvedWmBundle => ({
  title: props.title ?? adapted?.title,
  agent: props.agent ?? adapted?.agent,
  runs: props.runs ?? adapted?.runs ?? [],
  frames: props.frames ?? adapted?.frames,
  ...resolveWmWindow(props, adapted),
});

function projectWmDisplay(
  bundle: ResolvedWmBundle,
  liveClock: number,
  control: MonitorControlMode,
  liveActive: boolean,
) {
  const activeClock = liveActive ? liveClock : bundle.now;
  return {
    activeClock,
    displayRuns: liveActive ? projectWmRunsAtClock(bundle.runs, activeClock) : bundle.runs,
    displayAgent: liveActive
      ? projectWmAgentAtClock(bundle.agent, bundle.frames, activeClock)
      : bundle.agent,
    displayControl: resolveWmLiveControl(control, bundle.runs, activeClock, liveActive),
  };
}

function useWorkflowMonitorModel<TSource>(props: WorkflowMonitorProps<TSource>) {
  const raw = props as WorkflowMonitorProps<unknown>;
  const bundle = resolveWmBundle(raw, useAdaptedData<WorkflowMonitorData, TSource>(props));
  const labels = useMemo(() => mergeWmLabels(props.labels), [props.labels]);
  const ctrl = useWorkflowMonitorControls(raw, bundle.agent);
  const reducedMotion = Boolean(useReducedMotion());
  const liveActive = Boolean(props.live || !bundle.hasExplicitNow) && !reducedMotion;
  const initialNow = props.live ? Math.min(bundle.to, bundle.from + 2_200) : bundle.now;
  const liveClock = useWorkflowLiveClock({
    enabled: liveActive,
    paused: ctrl.control === "you" || ctrl.selectedRunId !== null,
    from: bundle.from,
    to: bundle.to,
    initialNow,
    loop: props.loop ?? Boolean(props.live),
    speed: props.speed ?? 1,
  });

  return {
    bundle,
    labels,
    ctrl,
    reducedMotion,
    surface: props.surface ?? "clean",
    isEmpty: !bundle.agent && bundle.runs.length === 0,
    ...projectWmDisplay(bundle, liveClock, ctrl.control, liveActive),
  };
}

function WorkflowMonitorContent({
  m,
  onShift,
}: {
  m: ReturnType<typeof useWorkflowMonitorModel<unknown>>;
  onShift?: (dir: -1 | 1) => void;
}) {
  return (
    <>
      {m.displayAgent ? (
        <WmBrowserStage
          agent={m.displayAgent}
          control={m.displayControl}
          reducedMotion={m.reducedMotion}
          labels={m.labels}
          onToggleControl={m.ctrl.toggleControl}
        />
      ) : null}
      {m.bundle.runs.length > 0 ? (
        <WmTimelineSection
          runs={m.displayRuns}
          from={m.bundle.from}
          to={m.bundle.to}
          now={m.activeClock}
          control={m.displayControl}
          selectedRunId={m.ctrl.selectedRunId}
          reducedMotion={m.reducedMotion}
          labels={m.labels}
          onSelectRun={m.ctrl.selectRun}
          onCloseRun={m.ctrl.closeRun}
          onShift={onShift}
        />
      ) : null}
    </>
  );
}

export function WorkflowMonitor<TSource = WorkflowMonitorData>(
  props: WorkflowMonitorProps<TSource>,
) {
  const sectionId = useId();
  const m = useWorkflowMonitorModel(props);

  return (
    <section
      aria-label={props.label ?? `${m.bundle.title ?? m.labels.regionLabel} ${sectionId}`}
      data-surface={m.surface}
      className={wmRootClass(m.surface, props.className)}
      {...pickWmSectionAttrs(props as WorkflowMonitorProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, m.isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={5}
        className="w-full"
      >
        <WorkflowMonitorContent m={m} onShift={props.onShift} />
      </DataState>
    </section>
  );
}
