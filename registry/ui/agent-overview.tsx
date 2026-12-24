// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AgentTimeSplit,
  type AgentTimeSplitData,
  type TimeSlice,
} from "@/components/ui/agent-time-split";
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { LatencyRange, type LatencyRangeItem } from "@/components/ui/latency-range";
import {
  RunTransit,
  type RunTransitAgent,
  type RunTransitEndpoint,
  type RunTransitStatus,
} from "@/components/ui/run-transit";
import { RunWindow, type RunWindowAgent, type RunWindowValue } from "@/components/ui/run-window";
import { TokenBudget, type BudgetRun, type TokenBudgetData } from "@/components/ui/token-budget";
import {
  ToolActivity,
  type ToolActivityData,
  type ToolActivitySelection,
} from "@/components/ui/tool-activity";
import { cn } from "@/lib/utils";
import { Timer } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export const overviewRootClass = (className?: string): string =>
  cn(
    "@container/aov flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased",
    className,
  );

export const overviewGridClass = (): string =>
  "grid w-full min-w-0 grid-cols-1 items-stretch gap-3 @min-[720px]/aov:grid-cols-2";

const framedMotionCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 flex h-full w-full max-w-none flex-col",
    "[&>div]:flex [&>div]:h-full [&>div]:flex-1 [&>div]:flex-col",
    surface === "classic"
      ? "[&>div]:rounded-2xl [&>div]:bg-muted [&>div]:p-1 [&>div]:pt-0 [&>div]:shadow-xs [&>div]:ring-1 [&>div]:ring-border/70"
      : "[&>div]:rounded-xl [&>div]:bg-foreground/[0.02] [&>div]:p-0.5 [&>div]:pt-0 [&>div]:shadow-none [&>div]:ring-1 [&>div]:ring-inset [&>div]:ring-border/75 dark:[&>div]:bg-foreground/[0.03]",
  );

export const toolCallsCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=tool-activity-header]]:min-h-12 [&_[data-slot=tool-activity-header]]:px-3 [&_[data-slot=tool-activity-header]]:py-0",
    "[&_[data-slot=tool-activity-header]>div>span:first-child]:size-7 [&_[data-slot=tool-activity-header]>div>span:first-child]:bg-card [&_[data-slot=tool-activity-header]>div>span:first-child]:text-palette-orange [&_[data-slot=tool-activity-header]>div>span:first-child]:shadow-2xs [&_[data-slot=tool-activity-header]>div>span:first-child]:ring-1 [&_[data-slot=tool-activity-header]>div>span:first-child]:ring-border/80",
    "[&_[data-slot=data-state]]:flex [&_[data-slot=data-state]]:min-h-[152px] [&_[data-slot=data-state]]:flex-1 [&_[data-slot=tool-activity-body]]:flex-1",
    surface === "classic"
      ? "[&_[data-slot=data-state]]:rounded-xl [&_[data-slot=tool-activity-body]]:rounded-xl"
      : "[&_[data-slot=data-state]]:rounded-[10px] [&_[data-slot=tool-activity-body]]:rounded-[10px]",
  );

export const timeSplitCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 flex h-full w-full max-w-none flex-col",
    "[&_[data-slot=time-split-header]]:min-h-12 [&_[data-slot=time-split-header]]:px-3 [&_[data-slot=time-split-header]]:py-0",
    "[&_[data-slot=time-split-panel]]:min-h-[152px] [&_[data-slot=time-split-panel]]:flex-1 [&_[data-slot=time-split-panel]]:justify-between [&_[data-slot=time-split-panel]]:py-3.5 [&_[data-slot=time-split-panel]]:shadow-2xs",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 pt-0 shadow-xs ring-1 ring-border/70 [&_[data-slot=time-split-action]]:rounded-full [&_[data-slot=time-split-panel]]:rounded-xl"
      : "rounded-xl bg-foreground/[0.02] p-0.5 pt-0 ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03] [&_[data-slot=time-split-panel]]:rounded-[10px]",
  );

export const tokenBudgetCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=token-budget-header]]:min-h-12 [&_[data-slot=token-budget-header]]:px-3 [&_[data-slot=token-budget-header]]:py-0",
    "[&_[data-slot=token-budget-body]]:min-h-[152px] [&_[data-slot=token-budget-body]]:flex-1 [&_[data-slot=token-budget-body]]:justify-between",
    surface === "classic"
      ? "[&_[data-slot=token-budget-body]]:rounded-xl"
      : "[&_[data-slot=token-budget-body]]:rounded-[10px]",
  );

export const latencyRangeCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 h-full w-full max-w-none grid-rows-[auto_1fr]",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 pt-0 shadow-xs ring-1 ring-border/70 [&_button]:rounded-full"
      : "rounded-xl bg-foreground/[0.02] p-0.5 pt-0 shadow-none ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03]",
  );

export const runTransitCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=run-transit-header]]:min-h-12 [&_[data-slot=run-transit-header]]:px-3 [&_[data-slot=run-transit-header]]:py-0",
    "[&_[data-slot=run-transit-panel]]:min-h-[152px] [&_[data-slot=run-transit-panel]]:flex-1 [&_[data-slot=run-transit-panel]]:justify-center",
    surface === "classic"
      ? "[&_[data-slot=run-transit-panel]]:rounded-xl"
      : "[&_[data-slot=run-transit-panel]]:rounded-[10px]",
  );

export const runWindowCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=run-window-header]]:min-h-12 [&_[data-slot=run-window-header]]:px-3 [&_[data-slot=run-window-header]]:py-0",
    "[&_[data-slot=run-window-body]]:min-h-[152px] [&_[data-slot=run-window-body]]:flex-1 [&_[data-slot=run-window-body]]:justify-center",
    surface === "classic"
      ? "[&_[data-slot=run-window-body]]:rounded-xl"
      : "[&_[data-slot=run-window-body]]:rounded-[10px]",
  );
export type AgentOverviewSurface = "clean" | "classic";

export type AgentOverviewCardKey =
  "toolCalls" | "timeSplit" | "tokenBudget" | "latencyRange" | "runTransit" | "runWindow";

export interface AgentOverviewToolCallsCard {
  title?: ReactNode;
  unit?: string;
  data: ToolActivityData;
}

export interface AgentOverviewTimeSplitCard {
  title?: ReactNode;
  live?: boolean;
  slices: AgentTimeSplitData;
}

export interface AgentOverviewTokenBudgetCard {
  title?: ReactNode;
  data: TokenBudgetData;
}

export interface AgentOverviewLatencyCard {
  title?: string;
  target: number;
  points: readonly LatencyRangeItem[];
}

export interface AgentOverviewTransitCard {
  title?: ReactNode;
  agent: RunTransitAgent;
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  progress: number;
  eta?: number;
  took?: number;
  status?: RunTransitStatus;
}

export interface AgentOverviewWindowCard {
  title?: ReactNode;
  taskLabel?: ReactNode;
  agent: RunWindowAgent;
  range: RunWindowValue;
  window: RunWindowValue;
  now: number;
  step?: number;
}

export interface AgentOverviewData {
  title?: ReactNode;
  subtitle?: ReactNode;
  toolCalls: AgentOverviewToolCallsCard;
  timeSplit: AgentOverviewTimeSplitCard;
  tokenBudget: AgentOverviewTokenBudgetCard;
  latencyRange: AgentOverviewLatencyCard;
  runTransit: AgentOverviewTransitCard;
  runWindow: AgentOverviewWindowCard;
}

export interface AgentOverviewLabels extends DataStateLabels {
  regionLabel: string;
  cardAction: string;
  toolCallsTitle: string;
  timeSplitTitle: string;
  tokenBudgetTitle: string;
  latencyRangeTitle: string;
  runTransitTitle: string;
  runWindowTitle: string;
}

export interface AgentOverviewBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AgentOverviewSurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  showCardActions?: boolean;
  onOpenCard?: (card: AgentOverviewCardKey) => void;
  selectedToolCell?: ToolActivitySelection | null;
  onSelectedToolCellChange?: (selection: ToolActivitySelection | null) => void;
  activeTimeSliceId?: string;
  onActiveTimeSliceChange?: (id: string | undefined) => void;
  onTimeSliceSelect?: (slice: TimeSlice) => void;
  selectedBudgetRunId?: string | null;
  onSelectedBudgetRunChange?: (runId: string | null, run: BudgetRun | null) => void;
  windowValue?: RunWindowValue;
  onWindowChange?: (value: [number, number]) => void;
  liveSimulation?: boolean;
  liveIntervalMs?: number;
  label?: string;
  textLabels?: Partial<AgentOverviewLabels>;
}

export type AgentOverviewProps<TSource = AgentOverviewData> = AgentOverviewBaseProps &
  DataSourceProps<AgentOverviewData, TSource>;
const DEFAULT_AGENT_OVERVIEW_LABELS: AgentOverviewLabels = {
  loading: "正在加载智能体运行概览…",
  empty: "暂无智能体遥测概览数据",
  error: "智能体运行概览加载失败",
  retry: "重新加载",
  regionLabel: "智能体运行概览",
  cardAction: "打开",
  toolCallsTitle: "工具调用",
  timeSplitTitle: "本周耗时分布",
  tokenBudgetTitle: "单次运行 Token",
  latencyRangeTitle: "响应耗时",
  runTransitTitle: "数据迁移任务",
  runWindowTitle: "下次计划运行",
};

const advanceToolDays = (data: AgentOverviewData["toolCalls"]["data"], tick: number) => {
  const { days, tools } = data;
  if (days.length === 0 || tools.length === 0) return data;
  const lastIndex = days.length - 1;
  const lastDay = days[lastIndex];
  if (!lastDay) return data;
  const firstId = tools[0]?.id;
  const secondId = tools[1]?.id;
  const nextCounts = { ...lastDay.counts };
  if (firstId) nextCounts[firstId] = (nextCounts[firstId] ?? 0) + tick * 2;
  if (secondId) nextCounts[secondId] = (nextCounts[secondId] ?? 0) + tick;
  return {
    tools,
    days: days.map((day, idx) => (idx === lastIndex ? { ...day, counts: nextCounts } : day)),
  };
};

const advanceTimeSlices = (slices: AgentOverviewData["timeSplit"]["slices"], tick: number) =>
  slices.map((slice, idx) => {
    if (idx === 0) return { ...slice, ms: slice.ms + tick * 180_000 };
    if (idx === 1) return { ...slice, ms: slice.ms + tick * 60_000 };
    return slice;
  });

const advanceTransit = (card: AgentOverviewTransitCard, tick: number): AgentOverviewTransitCard => {
  if (card.status && card.status !== "running") return card;
  const cycle = 20;
  const baseSteps = Math.round(Math.max(0, Math.min(1, card.progress)) * 16);
  const phase = (baseSteps + tick) % cycle;
  if (phase >= 17) {
    return { ...card, progress: 1, status: "done", eta: 0 };
  }
  const progress = Math.min(0.98, +(0.12 + (phase / 16) * 0.86).toFixed(3));
  const totalMs = card.took ?? 846_000;
  return {
    ...card,
    progress,
    status: "running",
    eta: Math.max(1_000, Math.round((1 - progress) * totalMs)),
  };
};

const applyOverviewLiveStep = (data: AgentOverviewData, tick: number): AgentOverviewData => {
  if (tick <= 0) return data;
  return {
    ...data,
    toolCalls: {
      ...data.toolCalls,
      data: advanceToolDays(data.toolCalls.data, tick),
    },
    timeSplit: {
      ...data.timeSplit,
      slices: advanceTimeSlices(data.timeSplit.slices, tick),
    },
    runTransit: advanceTransit(data.runTransit, tick),
  };
};
const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const useOverviewReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

function useOverviewLiveTick(enabled: boolean, reducedMotion: boolean, intervalMs = 2200): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const id = window.setInterval(() => setTick((prev) => prev + 1), Math.max(800, intervalMs));
    return () => window.clearInterval(id);
  }, [enabled, intervalMs, reducedMotion]);
  return tick;
}
interface OverviewCardsProps {
  data: AgentOverviewData;
  surface: AgentOverviewSurface;
  labels: AgentOverviewLabels;
  showCardActions: boolean;
  callbacks: Pick<
    AgentOverviewBaseProps,
    | "onOpenCard"
    | "selectedToolCell"
    | "onSelectedToolCellChange"
    | "activeTimeSliceId"
    | "onActiveTimeSliceChange"
    | "onTimeSliceSelect"
    | "selectedBudgetRunId"
    | "onSelectedBudgetRunChange"
    | "windowValue"
    | "onWindowChange"
  >;
}

const makeAction = (
  show: boolean,
  onOpen: ((card: AgentOverviewCardKey) => void) | undefined,
  card: AgentOverviewCardKey,
): (() => void) | undefined => (show ? () => onOpen?.(card) : undefined);

function OverviewTopRow({ data, surface, labels, showCardActions, callbacks }: OverviewCardsProps) {
  return (
    <>
      <ToolActivity
        data={data.toolCalls.data}
        title={data.toolCalls.title ?? labels.toolCallsTitle}
        unit={data.toolCalls.unit}
        surface={surface}
        selected={callbacks.selectedToolCell}
        onSelectedChange={callbacks.onSelectedToolCellChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "toolCalls")}
        labels={{ action: labels.cardAction }}
        className={toolCallsCardClass(surface)}
      />
      <AgentTimeSplit
        data={data.timeSplit.slices}
        title={data.timeSplit.title ?? labels.timeSplitTitle}
        live={data.timeSplit.live ?? true}
        icon={<Timer className="size-4 text-palette-purple" aria-hidden="true" />}
        activeId={callbacks.activeTimeSliceId}
        onActiveIdChange={callbacks.onActiveTimeSliceChange}
        onSliceSelect={callbacks.onTimeSliceSelect}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "timeSplit")}
        labels={{ action: labels.cardAction }}
        className={timeSplitCardClass(surface)}
      />
    </>
  );
}

function OverviewMiddleRow({
  data,
  surface,
  labels,
  showCardActions,
  callbacks,
}: OverviewCardsProps) {
  return (
    <>
      <TokenBudget
        data={data.tokenBudget.data}
        title={data.tokenBudget.title ?? labels.tokenBudgetTitle}
        surface={surface}
        selectedRunId={callbacks.selectedBudgetRunId}
        onSelectedRunIdChange={callbacks.onSelectedBudgetRunChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "tokenBudget")}
        labels={{ action: labels.cardAction }}
        className={tokenBudgetCardClass(surface)}
      />
      <LatencyRange
        data={[...data.latencyRange.points]}
        target={data.latencyRange.target}
        title={data.latencyRange.title ?? labels.latencyRangeTitle}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "latencyRange")}
        labels={{ action: labels.cardAction }}
        className={latencyRangeCardClass(surface)}
      />
    </>
  );
}

function OverviewBottomRow({
  data,
  surface,
  labels,
  showCardActions,
  callbacks,
}: OverviewCardsProps) {
  const transit = data.runTransit;
  const win = data.runWindow;

  return (
    <>
      <RunTransit
        title={transit.title ?? labels.runTransitTitle}
        agent={transit.agent}
        from={transit.from}
        to={transit.to}
        progress={transit.progress}
        eta={transit.eta}
        took={transit.took}
        status={transit.status}
        surface={surface}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "runTransit")}
        labels={{ action: labels.cardAction }}
        className={runTransitCardClass(surface)}
      />
      <RunWindow
        title={win.title ?? labels.runWindowTitle}
        label={win.taskLabel}
        agent={win.agent}
        range={win.range}
        value={callbacks.windowValue}
        defaultValue={win.window}
        now={win.now}
        step={win.step}
        surface={surface}
        onValueChange={callbacks.onWindowChange}
        onAction={makeAction(showCardActions, callbacks.onOpenCard, "runWindow")}
        labels={{ action: labels.cardAction }}
        className={runWindowCardClass(surface)}
      />
    </>
  );
}

function AgentOverviewCardsGrid(props: OverviewCardsProps) {
  return (
    <div
      data-slot="agent-overview-grid"
      className="grid w-full min-w-0 grid-cols-1 items-stretch gap-3 @min-[720px]/aov:grid-cols-2"
    >
      <OverviewTopRow {...props} />
      <OverviewMiddleRow {...props} />
      <OverviewBottomRow {...props} />
    </div>
  );
}
const pickSectionAttrs = (
  props: AgentOverviewProps<unknown>,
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
    surface: _sf,
    title: _t,
    subtitle: _sub,
    showCardActions: _sca,
    onOpenCard: _ooc,
    selectedToolCell: _stc,
    onSelectedToolCellChange: _ostc,
    activeTimeSliceId: _ats,
    onActiveTimeSliceChange: _oats,
    onTimeSliceSelect: _otss,
    selectedBudgetRunId: _sbr,
    onSelectedBudgetRunChange: _osbr,
    windowValue: _wv,
    onWindowChange: _owc,
    liveSimulation: _lsim,
    liveIntervalMs: _li,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function OverviewHeader({ title, subtitle }: { title?: ReactNode; subtitle?: ReactNode }) {
  if (!title && !subtitle) return null;
  return (
    <header data-slot="agent-overview-header" className="flex flex-col gap-1">
      {title ? (
        <h2 className="m-0 text-base leading-6 font-medium tracking-tight text-foreground">
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <p className="m-0 text-[13px] leading-5 text-muted-foreground">{subtitle}</p>
      ) : null}
    </header>
  );
}

function useOverviewModel<TSource>(props: AgentOverviewProps<TSource>) {
  const adapted = useAdaptedData<AgentOverviewData, TSource>(props);
  const reducedMotion = useOverviewReducedMotion();
  const tick = useOverviewLiveTick(
    Boolean(props.liveSimulation),
    reducedMotion,
    props.liveIntervalMs,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OVERVIEW_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const resolvedData = useMemo(
    () => (adapted ? applyOverviewLiveStep(adapted, tick) : undefined),
    [adapted, tick],
  );
  return { labels, resolvedData, status: resolveDataStatus(props.status, !resolvedData) };
}

export function AgentOverview<TSource = AgentOverviewData>(props: AgentOverviewProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const { labels, resolvedData, status } = useOverviewModel(props);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${regionId}`}
      data-slot="agent-overview"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={overviewRootClass(props.className)}
      {...pickSectionAttrs(props as AgentOverviewProps<unknown>)}
    >
      <OverviewHeader
        title={props.title ?? resolvedData?.title}
        subtitle={props.subtitle ?? resolvedData?.subtitle}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {resolvedData ? (
          <AgentOverviewCardsGrid
            data={resolvedData}
            surface={surface}
            labels={labels}
            showCardActions={props.showCardActions ?? true}
            callbacks={props as AgentOverviewProps<unknown>}
          />
        ) : null}
      </DataState>
    </section>
  );
}
