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
import {
  Check,
  ChevronDown,
  Clock,
  Code2,
  CreditCard,
  Database,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  isValidElement,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const riRootClass = (className?: string): string =>
  cn(
    "@container/ri relative box-border flex w-full max-w-[960px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    className,
  );

export const riSummaryCardClass = (surface: RunInspectorSurface): string =>
  cn(
    "mx-auto mb-5 w-full max-w-[680px] rounded-[10px] bg-card px-5 py-3",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]",
  );

export const riAgentCardClass = (
  surface: RunInspectorSurface,
  selected: boolean,
  dimmed: boolean,
): string =>
  cn(
    "relative flex min-w-0 flex-col gap-1.5 rounded-lg bg-card p-2.5 text-card-foreground transition-[opacity,box-shadow] duration-200 motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    selected && "ring-1 ring-signal/60 shadow-sm",
    dimmed && "opacity-40",
  );

export const riStatusPillClass = (status: RunSpanStatus): string => {
  const base =
    "inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[4px] px-1.5 text-[11px] leading-none font-medium";
  if (status === "done") return `${base} bg-success-soft text-success`;
  if (status === "failed") return `${base} bg-destructive-soft text-destructive`;
  if (status === "waiting") return `${base} bg-warning-soft text-warning`;
  return `${base} bg-info-soft text-info`;
};

export const riCallBarClass = (
  kind: RunSpanKind,
  status: RunSpanStatus,
  _reducedMotion: boolean,
): string => {
  const base =
    "absolute inset-y-0 overflow-hidden rounded-[2.5px] border-r-2 transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  if (status === "failed") return `${base} bg-destructive-soft border-destructive`;
  if (status === "running") {
    return cn(
      base,
      kind === "llm"
        ? "bg-palette-purple/22 border-palette-purple"
        : "bg-palette-cyan/24 border-palette-cyan",
    );
  }
  if (kind === "llm") return `${base} bg-palette-purple/16 border-palette-purple/55`;
  return `${base} bg-palette-cyan/16 border-palette-cyan/55`;
};
export type RunInspectorSurface = "clean" | "classic";

export type RunSpanKind = "agent" | "llm" | "tool";

export type RunSpanStatus = "running" | "done" | "waiting" | "failed";

export type RunSpanIcon =
  "spark" | "search" | "doc" | "db" | "star" | "code" | "stripe" | "shield" | "terminal";

export interface RunSpan {
  id: string;
  name: string;
  kind: RunSpanKind;
  status: RunSpanStatus;
  start: number;
  end?: number;
  model?: string;
  icon?: RunSpanIcon | ReactNode;
  task?: string;
  tool?: string;
  args?: string;
  result?: string;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: readonly RunSpan[];
}

export interface RunInspectorData {
  title?: string;
  run: RunSpan;
  supervisor?: RunSpan;
  startedAt?: number;
  now?: number;
}

export interface RunInspectorLabels extends DataStateLabels {
  regionLabel: string;
  wholeRunLabel: string;
  agentsCount: (count: number) => string;
  runningCount: (count: number) => string;
  durationLabel: string;
  costLabel: string;
  tokensLabel: string;
  modelCallsLabel: string;
  toolCallsLabel: string;
  errorsLabel: string;
  statusRunning: string;
  statusDone: string;
  statusWaiting: string;
  statusFailed: string;
  promptPrefix: string;
  argsPrefix: string;
  moreCalls: (count: number) => string;
  showLess: string;
  foldBranchLabel: (count: number, expanded: boolean) => string;
}

export interface RunInspectorBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: RunInspectorSurface;
  title?: ReactNode;
  run?: RunSpan;
  supervisor?: RunSpan;
  startedAt?: number;
  now?: number;
  live?: boolean;
  loop?: boolean;
  speed?: number;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  call?: string | null;
  defaultCall?: string | null;
  onCallChange?: (id: string | null) => void;
  formatCost?: (amount: number) => string;
  maxVisibleCalls?: number;
  label?: string;
  labels?: Partial<RunInspectorLabels>;
}

export type RunInspectorProps<TSource = RunInspectorData> = RunInspectorBaseProps &
  DataSourceProps<RunInspectorData, TSource>;
const RI_TICK_MS = 120;
const RI_HOLD_MS = 2_400;
const RI_LOOP_START_MS = 2_000;

function hasRunningSpan(roots: readonly RunSpan[]): boolean {
  let found = false;
  const walk = (span: RunSpan) => {
    if (found) return;
    if (span.status === "running") {
      found = true;
      return;
    }
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return found;
}

function computeRunMaxEnd(roots: readonly RunSpan[]): number {
  let maxTs = 0;
  const walk = (span: RunSpan) => {
    const candidate = span.end ?? span.start + 4_000;
    if (candidate > maxTs) maxTs = candidate;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return Math.max(10_000, maxTs);
}

interface RiLiveClockOptions {
  enabled: boolean;
  paused: boolean;
  initialClock: number;
  maxClock: number;
  loop: boolean;
  speed: number;
}

function useRunInspectorClock(opt: RiLiveClockOptions): number {
  const [clock, setClock] = useState<number>(opt.initialClock);
  const holdRef = useRef(0);

  useEffect(() => {
    if (!opt.enabled || opt.paused) return;
    const step = Math.max(40, Math.round(RI_TICK_MS * opt.speed));
    const timer = window.setInterval(() => {
      setClock((prev) => {
        if (prev < opt.maxClock) return Math.min(opt.maxClock, prev + step);
        if (!opt.loop) return opt.maxClock;
        holdRef.current += RI_TICK_MS;
        if (holdRef.current < RI_HOLD_MS) return opt.maxClock;
        holdRef.current = 0;
        return Math.min(opt.maxClock, RI_LOOP_START_MS);
      });
    }, RI_TICK_MS);
    return () => window.clearInterval(timer);
  }, [opt.enabled, opt.paused, opt.maxClock, opt.loop, opt.speed]);

  return opt.enabled ? clock : opt.initialClock;
}

const scaleOptionalNumber = (value: number | undefined, ratio: number, digits = 0) => {
  if (value === undefined) return undefined;
  const scaled = value * ratio;
  return digits === 0 ? Math.round(scaled) : Number(scaled.toFixed(digits));
};

function projectLeafSpan(span: RunSpan, clock: number): RunSpan | null {
  if (clock < span.start) return null;
  if (span.end === undefined || clock >= span.end) return span;
  const ratio = Math.min(
    1,
    Math.max(0.08, (clock - span.start) / Math.max(1, span.end - span.start)),
  );
  return {
    ...span,
    status: "running",
    end: undefined,
    tokensIn: scaleOptionalNumber(span.tokensIn, ratio, 0),
    tokensOut: scaleOptionalNumber(span.tokensOut, ratio, 0),
    cost: scaleOptionalNumber(span.cost, ratio, 4),
  };
}

const resolveAgentProjectedStatus = (
  span: RunSpan,
  stillOpen: boolean,
  anyChildRunning: boolean,
): RunSpanStatus => {
  if (stillOpen || anyChildRunning) return "running";
  return span.status === "running" ? "done" : span.status;
};

function projectRunSpanAtClock(span: RunSpan, clock: number, maxClock: number): RunSpan | null {
  if (clock < span.start) return null;
  if (span.kind !== "agent") return projectLeafSpan(span, clock);

  const projectedKids: RunSpan[] = [];
  for (const child of span.children ?? []) {
    const next = projectRunSpanAtClock(child, clock, maxClock);
    if (next) projectedKids.push(next);
  }
  const anyChildRunning = projectedKids.some((c) => c.status === "running");
  const stillOpen = span.end !== undefined ? clock < span.end : clock < maxClock || anyChildRunning;

  return {
    ...span,
    status: resolveAgentProjectedStatus(span, stillOpen, anyChildRunning),
    end: stillOpen ? undefined : (span.end ?? maxClock),
    children: projectedKids,
  };
}
const DEFAULT_RUN_INSPECTOR_LABELS: RunInspectorLabels = {
  loading: "正在加载智能体运行轨迹…",
  empty: "暂无可观测的运行记录",
  error: "运行轨迹加载失败",
  retry: "重试",
  regionLabel: "智能体运行观测器",
  wholeRunLabel: "全量运行汇总",
  agentsCount: (count) => `${count} 名智能体`,
  runningCount: (count) => `${count} 运行中`,
  durationLabel: "总耗时",
  costLabel: "总成本",
  tokensLabel: "Token 用量",
  modelCallsLabel: "模型调用",
  toolCallsLabel: "工具调用",
  errorsLabel: "错误数",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusWaiting: "等待中",
  statusFailed: "失败",
  promptPrefix: "提示词",
  argsPrefix: "调用参数",
  moreCalls: (count) => `+${count} 更多`,
  showLess: "收起",
  foldBranchLabel: (count, expanded) =>
    expanded ? `收起 ${count} 个子智能体` : `展开 ${count} 个子智能体`,
};

interface RunMetricTotals {
  durationMs: number;
  cost: number;
  tokens: number;
  modelCalls: number;
  toolCalls: number;
  errors: number;
}

const defaultFormatRiCost = (amount: number): string => {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe === 0) return "$0";
  if (safe < 0.01) return `$${safe.toFixed(3)}`;
  return `$${safe.toFixed(2)}`;
};

const formatRiDuration = (ms: number): string => {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0);
  if (safe < 10_000) return `${(safe / 1000).toFixed(1)}s`;
  const totalSec = Math.round(safe / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${secs}s`;
};

const formatRiTokens = (tokens: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(tokens) ? tokens : 0));
  if (safe >= 10_000) return `${Math.round(safe / 1000)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(safe);
};

const collectAgents = (roots: readonly RunSpan[]): RunSpan[] => {
  const list: RunSpan[] = [];
  const walk = (node: RunSpan) => {
    if (node.kind === "agent") list.push(node);
    for (const child of node.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return list;
};

const findAgentSpan = (roots: readonly RunSpan[], id: string | null): RunSpan | null => {
  if (!id) return null;
  return collectAgents(roots).find((agent) => agent.id === id) ?? null;
};

const splitAgentChildren = (agent: RunSpan) => {
  const calls: RunSpan[] = [];
  const subAgents: RunSpan[] = [];
  for (const child of agent.children ?? []) {
    if (child.kind === "agent") subAgents.push(child);
    else calls.push(child);
  }
  return { calls, subAgents };
};

const computeRunClock = (roots: readonly RunSpan[], explicitNow?: number): number => {
  if (explicitNow !== undefined) return explicitNow;
  let maxTs = 0;
  const walk = (span: RunSpan) => {
    if (span.start > maxTs) maxTs = span.start;
    if (span.end !== undefined && span.end > maxTs) maxTs = span.end;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return maxTs;
};

const addSpanToTotals = (span: RunSpan, totals: RunMetricTotals) => {
  totals.cost += span.cost ?? 0;
  totals.tokens += (span.tokensIn ?? 0) + (span.tokensOut ?? 0);
  if (span.kind === "llm") totals.modelCalls += 1;
  if (span.kind === "tool") totals.toolCalls += 1;
  if (span.status === "failed") totals.errors += 1;
};

const computeScopeMetrics = (roots: readonly RunSpan[], clock: number): RunMetricTotals => {
  const totals: RunMetricTotals = {
    durationMs: 0,
    cost: 0,
    tokens: 0,
    modelCalls: 0,
    toolCalls: 0,
    errors: 0,
  };
  let minStart = Number.POSITIVE_INFINITY;
  let maxEnd = 0;

  const walk = (span: RunSpan) => {
    addSpanToTotals(span, totals);
    if (span.start < minStart) minStart = span.start;
    const endTs = span.end ?? clock;
    if (endTs > maxEnd) maxEnd = endTs;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  totals.durationMs = Number.isFinite(minStart) ? Math.max(0, maxEnd - minStart) : 0;
  return totals;
};

const computeBarRect = (
  call: RunSpan,
  winStart: number,
  winEnd: number,
  clock: number,
): { leftPct: number; widthPct: number } => {
  const span = Math.max(1, winEnd - winStart);
  const startClamped = Math.max(winStart, call.start);
  const endClamped = Math.min(winEnd, call.end ?? clock);
  const leftPct = Math.min(92, Math.max(0, ((startClamped - winStart) / span) * 100));
  const rawWidth = ((Math.max(startClamped, endClamped) - startClamped) / span) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(8, rawWidth));
  return { leftPct, widthPct };
};
function RiTitleSparkle() {
  return (
    <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-signal" />
  );
}

const ICON_COMPONENTS: Record<RunSpanIcon, { Comp: typeof Sparkles; tone: string }> = {
  spark: { Comp: Sparkles, tone: "text-palette-orange" },
  search: { Comp: Search, tone: "text-palette-cyan" },
  doc: { Comp: FileText, tone: "text-foreground/75" },
  db: { Comp: Database, tone: "text-palette-blue" },
  star: { Comp: Star, tone: "text-palette-amber" },
  code: { Comp: Code2, tone: "text-foreground/80" },
  stripe: { Comp: CreditCard, tone: "text-palette-purple" },
  shield: { Comp: ShieldCheck, tone: "text-palette-purple" },
  terminal: { Comp: Terminal, tone: "text-foreground/80" },
};

function RiSpanGlyph({ icon, kind }: { icon?: RunSpanIcon | ReactNode; kind?: RunSpanKind }) {
  if (isValidElement(icon)) return icon;
  const key =
    typeof icon === "string" && Object.hasOwn(ICON_COMPONENTS, icon)
      ? (icon as RunSpanIcon)
      : undefined;
  const entry = key
    ? ICON_COMPONENTS[key]
    : kind === "llm"
      ? ICON_COMPONENTS.spark
      : ICON_COMPONENTS.code;
  const Comp = entry.Comp;
  return <Comp size={12} strokeWidth={1.8} aria-hidden="true" className={entry.tone} />;
}

function RiStatusPill({
  status,
  reducedMotion,
  labels,
}: {
  status: RunSpanStatus;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
}) {
  if (status === "done") {
    return (
      <span className={riStatusPillClass(status)}>
        <Check size={11} strokeWidth={2.2} aria-hidden="true" />
        <span>{labels.statusDone}</span>
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className={riStatusPillClass(status)}>
        <XCircle size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusFailed}</span>
      </span>
    );
  }
  if (status === "waiting") {
    return (
      <span className={riStatusPillClass(status)}>
        <Clock size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusWaiting}</span>
      </span>
    );
  }
  return (
    <span className={riStatusPillClass(status)}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-2.5 rounded-full border-[1.5px] border-info/30 border-t-info",
          !reducedMotion && "animate-spin",
        )}
      />
      <span>{labels.statusRunning}</span>
    </span>
  );
}
function RunInspectorTitleBar({
  title,
  agentCount,
  runningCount,
  totalCost,
  labels,
}: {
  title: ReactNode;
  agentCount: number;
  runningCount: number;
  totalCost: string;
  labels: RunInspectorLabels;
}) {
  return (
    <div className="mx-auto mb-3.5 flex w-full max-w-[680px] flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <RiTitleSparkle />
        <h2 className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">{title}</h2>
      </div>
      <div
        aria-live="polite"
        className="flex shrink-0 items-center gap-2.5 text-xs leading-4 tabular-nums"
      >
        <span className="text-muted-foreground">{labels.agentsCount(agentCount)}</span>
        {runningCount > 0 ? (
          <span className="font-medium text-signal">{labels.runningCount(runningCount)}</span>
        ) : null}
        <span className="font-medium text-foreground">{totalCost}</span>
      </div>
    </div>
  );
}

function RunInspectorSummaryCard({
  scopeLabel,
  totals,
  surface,
  formatCost,
  labels,
}: {
  scopeLabel: string;
  totals: RunMetricTotals;
  surface: RunInspectorSurface;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
}) {
  const entries: readonly { key: string; dt: string; dd: string; bad?: boolean }[] = [
    { key: "duration", dt: labels.durationLabel, dd: formatRiDuration(totals.durationMs) },
    { key: "cost", dt: labels.costLabel, dd: formatCost(totals.cost) },
    { key: "tokens", dt: labels.tokensLabel, dd: formatRiTokens(totals.tokens) },
    { key: "model", dt: labels.modelCallsLabel, dd: String(totals.modelCalls) },
    { key: "tool", dt: labels.toolCallsLabel, dd: String(totals.toolCalls) },
    { key: "errors", dt: labels.errorsLabel, dd: String(totals.errors), bad: totals.errors > 0 },
  ];

  return (
    <div data-ri-summary="" aria-label={scopeLabel} className={riSummaryCardClass(surface)}>
      <dl className="m-0 grid grid-cols-3 gap-x-6 gap-y-3 @[640px]/ri:grid-cols-6">
        {entries.map((item) => (
          <div key={item.key} className="flex min-w-0 flex-col gap-0.5">
            <dt className="m-0 truncate text-[11px] leading-4 text-muted-foreground">{item.dt}</dt>
            <dd
              data-ri-metric={item.key}
              data-bad={item.bad ? "true" : undefined}
              className={cn(
                "m-0 truncate text-[13px] leading-5 font-medium tabular-nums",
                item.bad ? "text-destructive" : "text-foreground",
              )}
            >
              {item.dd}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function callStatusText(status: RunSpan["status"], labels: RunInspectorLabels): string {
  if (status === "failed") return labels.statusFailed;
  if (status === "running") return labels.statusRunning;
  if (status === "waiting") return labels.statusWaiting;
  return labels.statusDone;
}

function RunCallDetailBody({ call, labels }: { call: RunSpan; labels: RunInspectorLabels }) {
  const prefix = call.kind === "llm" ? labels.promptPrefix : labels.argsPrefix;
  const rawInput = call.input ?? call.args;
  const outputText = call.output ?? call.result;
  return (
    <>
      {call.error ? (
        <p className="m-0 text-xs font-medium text-destructive">{call.error}</p>
      ) : outputText ? (
        <p className="m-0 line-clamp-3 text-xs text-foreground/85">{outputText}</p>
      ) : null}
      {rawInput ? (
        <p className="m-0 truncate font-mono text-[11px] text-muted-foreground">
          <span className="mr-1.5 font-sans font-medium text-muted-foreground/80">{prefix}</span>
          {rawInput}
        </p>
      ) : null}
    </>
  );
}

function RunCallDetailDrawer({
  detailId,
  call,
  reducedMotion,
  labels,
}: {
  detailId: string;
  call: RunSpan;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
}) {
  const what = call.tool ?? call.model ?? call.kind;
  return (
    <motion.div
      id={detailId}
      data-ri-detail={call.id}
      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="my-1 flex flex-col gap-1 rounded-[7px] bg-secondary/80 px-2.5 py-2 text-xs leading-[17px]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] font-medium text-foreground">{what}</span>
        <span
          className={cn(
            "shrink-0 text-[11px] font-medium",
            call.status === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {callStatusText(call.status, labels)}
        </span>
      </div>
      <RunCallDetailBody call={call} labels={labels} />
    </motion.div>
  );
}

interface RunCallRowProps {
  call: RunSpan;
  open: boolean;
  winStart: number;
  winEnd: number;
  clock: number;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

function RunCallMiniBar({
  leftPct,
  widthPct,
  call,
  reducedMotion,
}: {
  leftPct: number;
  widthPct: number;
  call: RunSpan;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative h-2 w-14 overflow-hidden rounded-[3px] bg-foreground/[0.045]"
    >
      <span
        style={{ left: `${leftPct.toFixed(1)}%`, width: `${widthPct.toFixed(1)}%` }}
        className={riCallBarClass(call.kind, call.status, reducedMotion)}
      >
        {call.status === "running" && !reducedMotion ? (
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-120%", "280%"] }}
            transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 w-5 bg-linear-to-r from-transparent via-white/75 to-transparent"
          />
        ) : null}
      </span>
    </span>
  );
}

function RunCallRowCells({
  call,
  rect,
  durationText,
  reducedMotion,
}: {
  call: RunSpan;
  rect: { leftPct: number; widthPct: number };
  durationText: string;
  reducedMotion: boolean;
}) {
  return (
    <>
      <span className="inline-flex size-4 items-center justify-center">
        <RiSpanGlyph icon={call.icon} kind={call.kind} />
      </span>
      <span className="min-w-0 truncate text-foreground">{call.name}</span>
      <RunCallMiniBar
        leftPct={rect.leftPct}
        widthPct={rect.widthPct}
        call={call}
        reducedMotion={reducedMotion}
      />
      <span
        className={cn(
          "text-right text-[11px] tabular-nums",
          call.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {durationText}
      </span>
    </>
  );
}

const formatRowAria = (call: RunSpan, durationText: string, labels: RunInspectorLabels) =>
  `${call.name}，${durationText}${call.status === "failed" ? `，${labels.statusFailed}` : ""}`;

function RunCallRow(p: RunCallRowProps) {
  const detailId = `ri-call-${p.call.id}`;
  const rect = computeBarRect(p.call, p.winStart, p.winEnd, p.clock);
  const durationText =
    p.call.status === "running" ? "…" : formatRiDuration((p.call.end ?? p.clock) - p.call.start);

  return (
    <motion.div
      initial={p.reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col"
    >
      <button
        type="button"
        data-ri-call={p.call.id}
        data-status={p.call.status}
        aria-expanded={p.open}
        aria-controls={p.open ? detailId : undefined}
        aria-label={formatRowAria(p.call, durationText, p.labels)}
        onClick={() => p.onToggleCall(p.call.id)}
        onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
          if (e.key === "Escape" && p.open) {
            e.preventDefault();
            p.onCloseCall();
          }
        }}
        className={cn(
          "grid h-6 w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)_56px_40px] items-center gap-1.5 rounded-md border-0 px-1.5 text-left text-xs transition-colors",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          p.open ? "bg-accent" : "bg-transparent hover:bg-accent/70",
        )}
      >
        <RunCallRowCells
          call={p.call}
          rect={rect}
          durationText={durationText}
          reducedMotion={p.reducedMotion}
        />
      </button>
      {p.open ? (
        <RunCallDetailDrawer
          detailId={detailId}
          call={p.call}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
        />
      ) : null}
    </motion.div>
  );
}

interface RunAgentTraceListProps {
  calls: readonly RunSpan[];
  winStart: number;
  winEnd: number;
  clock: number;
  openCallId: string | null;
  expanded: boolean;
  maxVisible: number;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onToggleExpand: () => void;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

function RunAgentTraceList(p: RunAgentTraceListProps) {
  if (p.calls.length === 0) return null;
  const hasOverflow = p.calls.length > p.maxVisible;
  const visible = hasOverflow && !p.expanded ? p.calls.slice(0, p.maxVisible) : p.calls;
  const hiddenCount = p.calls.length - p.maxVisible;

  return (
    <div className="mt-0.5 flex flex-col gap-[1px] border-t border-border/70 pt-1.5">
      {visible.map((call) => (
        <RunCallRow
          key={call.id}
          call={call}
          open={p.openCallId === call.id}
          winStart={p.winStart}
          winEnd={p.winEnd}
          clock={p.clock}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onToggleCall={p.onToggleCall}
          onCloseCall={p.onCloseCall}
        />
      ))}
      {hasOverflow ? (
        <button
          type="button"
          data-ri-more=""
          onClick={p.onToggleExpand}
          className="mt-0.5 inline-flex h-[22px] w-fit cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {p.expanded ? p.labels.showLess : p.labels.moreCalls(hiddenCount)}
        </button>
      ) : null}
    </div>
  );
}
interface RunAgentCardProps {
  agent: RunSpan;
  surface: RunInspectorSurface;
  selectedId: string | null;
  openCallId: string | null;
  clock: number;
  maxVisibleCalls: number;
  reducedMotion: boolean;
  folded?: boolean;
  onToggleFold?: () => void;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
  onPickAgent: (id: string) => void;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

function AgentCardHeader({
  agent,
  selected,
  reducedMotion,
  labels,
  onPick,
}: {
  agent: RunSpan;
  selected: boolean;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      data-ri-pick={agent.id}
      aria-pressed={selected}
      onClick={onPick}
      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-md border-0 bg-transparent p-0.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-secondary/80 ring-1 ring-border/70"
          >
            <RiSpanGlyph icon={agent.icon} kind="llm" />
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
              {agent.name}
            </p>
            {agent.model ? (
              <p className="m-0 truncate text-[11px] leading-[14px] text-muted-foreground">
                {agent.model}
              </p>
            ) : null}
          </div>
        </div>
        <RiStatusPill status={agent.status} reducedMotion={reducedMotion} labels={labels} />
      </div>
      {agent.task ? (
        <p className="m-0 line-clamp-2 text-xs leading-4 text-muted-foreground">{agent.task}</p>
      ) : null}
    </button>
  );
}

function AgentCardFooter({
  costText,
  durationText,
  subCount,
  folded,
  labels,
  onToggleFold,
}: {
  costText: string;
  durationText: string;
  subCount: number;
  folded?: boolean;
  labels: RunInspectorLabels;
  onToggleFold?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pt-1 text-[11.5px] leading-4 text-muted-foreground tabular-nums">
      <span>
        <strong className="font-medium text-foreground">{costText}</strong>
        {" · "}
        {durationText}
      </span>
      {subCount > 0 && onToggleFold ? (
        <button
          type="button"
          data-ri-fold=""
          aria-expanded={!folded}
          aria-label={labels.foldBranchLabel(subCount, !folded)}
          onClick={onToggleFold}
          className="inline-flex h-5 cursor-pointer items-center gap-0.5 rounded px-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <span>{subCount}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.8}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              folded && "-rotate-90",
            )}
          />
        </button>
      ) : null}
    </div>
  );
}

function RunAgentCard(p: RunAgentCardProps) {
  const [expandedCalls, setExpandedCalls] = useState(false);
  const { calls, subAgents } = splitAgentChildren(p.agent);
  const totals = computeScopeMetrics([p.agent], p.clock);
  const isSelected = p.selectedId === p.agent.id;
  const winStart = p.agent.start;
  const winEnd = Math.max(winStart + 1, p.agent.end ?? p.clock);

  const dimmed = p.selectedId !== null && !isSelected;

  return (
    <motion.div
      data-ri-agent={p.agent.id}
      data-kept={isSelected ? "true" : undefined}
      initial={p.reducedMotion ? false : { opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: dimmed ? 0.4 : 1, y: 0, scale: 1 }}
      transition={p.reducedMotion ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={riAgentCardClass(p.surface, isSelected, dimmed)}
    >
      <AgentCardHeader
        agent={p.agent}
        selected={isSelected}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onPick={() => p.onPickAgent(p.agent.id)}
      />
      <RunAgentTraceList
        calls={calls}
        winStart={winStart}
        winEnd={winEnd}
        clock={p.clock}
        openCallId={p.openCallId}
        expanded={expandedCalls}
        maxVisible={p.maxVisibleCalls}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onToggleExpand={() => setExpandedCalls((v) => !v)}
        onToggleCall={p.onToggleCall}
        onCloseCall={p.onCloseCall}
      />
      <AgentCardFooter
        costText={p.formatCost(totals.cost)}
        durationText={formatRiDuration(totals.durationMs)}
        subCount={subAgents.length}
        folded={p.folded}
        labels={p.labels}
        onToggleFold={p.onToggleFold}
      />
    </motion.div>
  );
}
type SharedCardProps = Omit<RunAgentCardProps, "agent" | "folded" | "onToggleFold">;

function HorizontalSupervisorLink() {
  return (
    <div aria-hidden="true" className="hidden items-center @[780px]/ri:flex">
      <svg width="44" height="12" viewBox="0 0 44 12" fill="none" className="w-full">
        <line
          x1="0"
          y1="6"
          x2="44"
          y2="6"
          stroke="var(--ui-palette-blue)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  );
}

function ChildBranchConnectors({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  if (count <= 0) return null;
  const draw = reducedMotion ? false : { pathLength: 0, opacity: 0 };
  const transition = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div aria-hidden="true" className="hidden h-9 w-full @[780px]/ri:block">
      <svg
        viewBox="0 0 900 36"
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        <circle cx="450" cy="3" r="3" fill="var(--ui-palette-blue)" fillOpacity="0.65" />
        <motion.line
          x1="450"
          y1="6"
          x2="450"
          y2="36"
          stroke="var(--ui-palette-blue)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          initial={draw}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={transition}
        />
        {count >= 2 ? (
          <motion.path
            d="M 150 36 V 24 Q 150 18 158 18 H 742 Q 750 18 750 24 V 36"
            fill="none"
            stroke="var(--ui-palette-blue)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            initial={draw}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={transition}
          />
        ) : null}
      </svg>
    </div>
  );
}

interface RunInspectorTreeProps extends SharedCardProps {
  run: RunSpan;
  supervisor?: RunSpan;
  folded: boolean;
  onToggleFold: () => void;
}

function TopTreeRow({
  run,
  supervisor,
  hasSubAgents,
  folded,
  onToggleFold,
  cardShared,
}: {
  run: RunSpan;
  supervisor?: RunSpan;
  hasSubAgents: boolean;
  folded: boolean;
  onToggleFold: () => void;
  cardShared: SharedCardProps;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 items-start gap-2.5",
        supervisor
          ? "@[780px]/ri:grid-cols-[minmax(0,1fr)_286px_44px_286px_minmax(0,1fr)] @[780px]/ri:gap-0"
          : "@[780px]/ri:grid-cols-[minmax(0,1fr)_292px_minmax(0,1fr)]",
      )}
    >
      <div className="hidden @[780px]/ri:block" aria-hidden="true" />
      <RunAgentCard
        {...cardShared}
        agent={run}
        folded={folded}
        onToggleFold={hasSubAgents ? onToggleFold : undefined}
      />
      {supervisor ? (
        <>
          <HorizontalSupervisorLink />
          <RunAgentCard {...cardShared} agent={supervisor} />
        </>
      ) : null}
    </div>
  );
}

function RunInspectorTree(p: RunInspectorTreeProps) {
  const { subAgents } = splitAgentChildren(p.run);
  const { run, supervisor, folded, onToggleFold, ...cardShared } = p;

  return (
    <div data-ri-tree="" data-picking={p.selectedId ? "true" : undefined} className="flex flex-col">
      <TopTreeRow
        run={run}
        supervisor={supervisor}
        hasSubAgents={subAgents.length > 0}
        folded={folded}
        onToggleFold={onToggleFold}
        cardShared={cardShared}
      />
      {subAgents.length > 0 && !folded ? (
        <div data-ri-children="" className="mt-2.5 flex flex-col @[780px]/ri:mt-0">
          <ChildBranchConnectors count={subAgents.length} reducedMotion={p.reducedMotion} />
          <div className="grid grid-cols-1 gap-2.5 border-l border-palette-blue/35 pl-4 @[780px]/ri:grid-cols-3 @[780px]/ri:border-l-0 @[780px]/ri:pl-0">
            {subAgents.map((child) => (
              <RunAgentCard key={child.id} {...cardShared} agent={child} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
const pickRiSectionAttrs = (
  props: RunInspectorProps<unknown>,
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
    run: _ru,
    supervisor: _sp,
    startedAt: _sa,
    now: _nw,
    live: _lv,
    loop: _lp,
    speed: _spd,
    selected: _se,
    defaultSelected: _ds,
    onSelectedChange: _osc,
    call: _ca,
    defaultCall: _dc,
    onCallChange: _occ,
    formatCost: _fc,
    maxVisibleCalls: _mvc,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function useRunInspectorControls(props: RunInspectorProps<unknown>) {
  const [innerSelected, setInnerSelected] = useState<string | null>(props.defaultSelected ?? null);
  const [innerCall, setInnerCall] = useState<string | null>(props.defaultCall ?? null);
  const [folded, setFolded] = useState(false);

  const selectedId = props.selected !== undefined ? props.selected : innerSelected;
  const openCallId = props.call !== undefined ? props.call : innerCall;

  const onPickAgent = (id: string) => {
    const next = selectedId === id ? null : id;
    if (props.selected === undefined) setInnerSelected(next);
    props.onSelectedChange?.(next);
  };
  const onToggleCall = (id: string) => {
    const next = openCallId === id ? null : id;
    if (props.call === undefined) setInnerCall(next);
    props.onCallChange?.(next);
  };
  const onCloseCall = () => {
    if (props.call === undefined) setInnerCall(null);
    props.onCallChange?.(null);
  };

  return {
    selectedId,
    openCallId,
    folded,
    toggleFold: () => setFolded((v) => !v),
    onPickAgent,
    onToggleCall,
    onCloseCall,
  };
}

interface RunInspectorBodyProps {
  run: RunSpan;
  supervisor?: RunSpan;
  title: RunInspectorProps<unknown>["title"];
  clock: number;
  surface: RunInspectorSurface;
  maxVisibleCalls: number;
  reducedMotion: boolean;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
  ctrl: ReturnType<typeof useRunInspectorControls>;
}

function RunInspectorBody(p: RunInspectorBodyProps) {
  const roots = p.supervisor ? [p.run, p.supervisor] : [p.run];
  const allAgents = collectAgents(roots);
  const runningCount = allAgents.filter((a) => a.status === "running").length;
  const wholeTotals = computeScopeMetrics(roots, p.clock);
  const selectedAgent = findAgentSpan(roots, p.ctrl.selectedId);
  const scopeTotals = selectedAgent ? computeScopeMetrics([selectedAgent], p.clock) : wholeTotals;

  return (
    <div className="flex flex-col">
      <RunInspectorTitleBar
        title={p.title ?? p.run.task ?? p.run.name}
        agentCount={allAgents.length}
        runningCount={runningCount}
        totalCost={p.formatCost(wholeTotals.cost)}
        labels={p.labels}
      />
      <RunInspectorSummaryCard
        scopeLabel={selectedAgent ? selectedAgent.name : p.labels.wholeRunLabel}
        totals={scopeTotals}
        surface={p.surface}
        formatCost={p.formatCost}
        labels={p.labels}
      />
      <RunInspectorTree
        run={p.run}
        supervisor={p.supervisor}
        surface={p.surface}
        selectedId={p.ctrl.selectedId}
        openCallId={p.ctrl.openCallId}
        clock={p.clock}
        maxVisibleCalls={p.maxVisibleCalls}
        reducedMotion={p.reducedMotion}
        folded={p.ctrl.folded}
        onToggleFold={p.ctrl.toggleFold}
        formatCost={p.formatCost}
        labels={p.labels}
        onPickAgent={p.ctrl.onPickAgent}
        onToggleCall={p.ctrl.onToggleCall}
        onCloseCall={p.ctrl.onCloseCall}
      />
    </div>
  );
}

function resolveProjectedRun(
  run: RunSpan | undefined,
  supervisor: RunSpan | undefined,
  clock: number,
  maxClock: number,
  projectLive: boolean,
) {
  if (!run || !projectLive) return { run, supervisor };
  return {
    run: projectRunSpanAtClock(run, clock, maxClock) ?? run,
    supervisor: supervisor
      ? (projectRunSpanAtClock(supervisor, clock, maxClock) ?? undefined)
      : undefined,
  };
}

const resolveRiRoots = (rawRun?: RunSpan, rawSup?: RunSpan): RunSpan[] =>
  rawRun ? (rawSup ? [rawRun, rawSup] : [rawRun]) : [];

function resolveRiClockConfig(
  roots: readonly RunSpan[],
  explicitNow: number | undefined,
  live: boolean | undefined,
  reducedMotion: boolean,
) {
  const maxClock = computeRunMaxEnd(roots);
  const autoTick = explicitNow === undefined && hasRunningSpan(roots);
  const enabled = Boolean(live || autoTick) && !reducedMotion && roots.length > 0;
  const initialClock = live ? Math.min(maxClock, 11_500) : computeRunClock(roots, explicitNow);
  return { maxClock, enabled, initialClock };
}

const resolveRiDataInputs = (
  props: RunInspectorProps<unknown>,
  adapted: RunInspectorData | undefined,
) => ({
  rawRun: props.run ?? adapted?.run,
  rawSup: props.supervisor ?? adapted?.supervisor,
  title: props.title ?? adapted?.title,
  explicitNow: props.now ?? adapted?.now,
});

const resolveRiOptions = (props: RunInspectorProps<unknown>) => ({
  loop: props.loop ?? Boolean(props.live),
  speed: props.speed ?? 1,
  surface: props.surface ?? ("clean" as const),
});

function useRunInspectorModel<TSource>(props: RunInspectorProps<TSource>) {
  const raw = props as RunInspectorProps<unknown>;
  const input = resolveRiDataInputs(raw, useAdaptedData<RunInspectorData, TSource>(props));
  const opts = resolveRiOptions(raw);
  const roots = useMemo(
    () => resolveRiRoots(input.rawRun, input.rawSup),
    [input.rawRun, input.rawSup],
  );
  const reducedMotion = Boolean(useReducedMotion());
  const ctrl = useRunInspectorControls(raw);
  const cfg = resolveRiClockConfig(roots, input.explicitNow, props.live, reducedMotion);
  const clock = useRunInspectorClock({
    enabled: cfg.enabled,
    paused: ctrl.openCallId !== null,
    initialClock: cfg.initialClock,
    maxClock: cfg.maxClock,
    loop: opts.loop,
    speed: opts.speed,
  });
  const projected = resolveProjectedRun(
    input.rawRun,
    input.rawSup,
    clock,
    cfg.maxClock,
    Boolean(props.live) && !reducedMotion,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_RUN_INSPECTOR_LABELS, ...props.labels }),
    [props.labels],
  );

  return {
    ...projected,
    title: input.title,
    clock,
    surface: opts.surface,
    reducedMotion,
    labels,
    ctrl,
  };
}

export function RunInspector<TSource = RunInspectorData>(props: RunInspectorProps<TSource>) {
  const sectionId = useId();
  const m = useRunInspectorModel(props);

  return (
    <section
      aria-label={props.label ?? `${m.labels.regionLabel} ${sectionId}`}
      data-surface={m.surface}
      className={riRootClass(props.className)}
      {...pickRiSectionAttrs(props as RunInspectorProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, !m.run)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={5}
        className="w-full"
      >
        {m.run ? (
          <RunInspectorBody
            run={m.run}
            supervisor={m.supervisor}
            title={m.title}
            clock={m.clock}
            surface={m.surface}
            maxVisibleCalls={props.maxVisibleCalls ?? 4}
            reducedMotion={m.reducedMotion}
            formatCost={props.formatCost ?? defaultFormatRiCost}
            labels={m.labels}
            ctrl={m.ctrl}
          />
        ) : null}
      </DataState>
    </section>
  );
}
