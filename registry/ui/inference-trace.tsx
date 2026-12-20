// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * InferenceTrace：将本地模型单次推理请求的权重加载、分词、预填充、KV 缓存、解码与流式输出绘制在同一时间轴瀑布图中。
 * 数据由使用者提供（data，可经 adapter 转换），组件负责时间轴推导、加载 / 空 / 错误状态与渲染。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlignLeft,
  ArrowRightToLine,
  Check,
  CircleDot,
  Cpu,
  Database,
  Gauge,
  LoaderCircle,
  Type,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type ComponentProps, type ReactNode, useMemo } from "react";

export const itrcRoot = [
  "group/itrc @container/itrc box-border grid grid-cols-1 min-w-0 w-full max-w-[36.25rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-2xl data-[surface=classic]:p-[18px] data-[surface=classic]:text-sm",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const itrcHeader = "flex flex-wrap items-center justify-between gap-3";

export const itrcIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/itrc:size-[34px] group-data-[surface=classic]/itrc:rounded-[10px]",
].join(" ");

export const itrcBadge = [
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-xs font-medium tabular-nums transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/itrc:h-[26px] group-data-[surface=classic]/itrc:rounded-full group-data-[surface=classic]/itrc:px-3 group-data-[surface=classic]/itrc:text-[12.5px] group-data-[surface=classic]/itrc:font-semibold",
].join(" ");

export const itrcBadgeRunning = "bg-muted text-foreground";
export const itrcBadgeDone = "bg-success/14 text-success dark:bg-success/18";

export const itrcGridCols = [
  "grid items-center gap-x-3",
  "grid-cols-[minmax(0,1fr)_auto] @min-[26.25rem]/itrc:grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_3.25rem] @min-[32.5rem]/itrc:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)_3.625rem]",
].join(" ");

export const itrcRow = [
  itrcGridCols,
  "min-w-0 min-h-[44px] py-1 @min-[26.25rem]/itrc:min-h-[34px] @min-[26.25rem]/itrc:py-0",
  "group-data-[surface=classic]/itrc:min-h-[46px] @min-[26.25rem]/itrc:group-data-[surface=classic]/itrc:min-h-9",
].join(" ");

export const itrcTrackCell =
  "relative col-span-2 mt-1 flex h-4 min-w-0 items-center overflow-hidden @min-[26.25rem]/itrc:col-span-1 @min-[26.25rem]/itrc:mt-0 @min-[26.25rem]/itrc:h-full";

export const itrcBarBase = [
  "relative overflow-hidden h-2 @min-[26.25rem]/itrc:h-2.5 rounded-[3px] min-w-[2px]",
  "group-data-[surface=classic]/itrc:h-[9px] @min-[26.25rem]/itrc:group-data-[surface=classic]/itrc:h-[11px] group-data-[surface=classic]/itrc:rounded-full",
].join(" ");

export const itrcSummary = [
  "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-muted/65 px-3.5 py-2.5 text-xs",
  "group-data-[surface=classic]/itrc:rounded-xl group-data-[surface=classic]/itrc:px-4 group-data-[surface=classic]/itrc:py-3 group-data-[surface=classic]/itrc:text-[13px]",
].join(" ");

export const STEP_BAR_STYLE: Record<InferenceTraceStepKind, CSSProperties> = {
  load: { background: "var(--ui-context-tools)" },
  tokenize: { background: "color-mix(in srgb, var(--ui-foreground) 32%, transparent)" },
  prefill: { background: "var(--ui-trail)" },
  cache: { background: "color-mix(in srgb, var(--ui-trail) 38%, var(--ui-card))" },
  decode: {
    backgroundImage:
      "repeating-linear-gradient(90deg, var(--ui-context-summary) 0 3px, color-mix(in srgb, var(--ui-context-summary) 42%, var(--ui-card)) 3px 4px)",
  },
  stream: { background: "color-mix(in srgb, var(--ui-context-summary) 45%, var(--ui-card))" },
  other: { background: "color-mix(in srgb, var(--ui-foreground) 28%, transparent)" },
};
export type InferenceTraceSurface = "clean" | "classic";

export type InferenceTraceStepKind =
  "load" | "tokenize" | "prefill" | "cache" | "decode" | "stream" | "other";

export type InferenceTraceStepState = "waiting" | "running" | "done";

export interface InferenceTraceModel {
  /** 模型名称，如 Llama 3.1 8B */
  name: string;
  /** 量化精度、运行硬件等辅助信息 */
  detail?: string;
  /** 模型厂商图标 */
  icon?: ReactNode;
}

export interface InferenceTraceStep {
  id: string;
  label: string;
  /** 阶段起点时间（毫秒） */
  start: number;
  /** 阶段结束时间（毫秒） */
  end: number;
  /** 阶段副信息（如 4.9 GB、1,240 tokens） */
  detail?: string;
  /** 阶段语义类别，决定默认图标与瀑布条色彩 */
  kind?: InferenceTraceStepKind;
  /** 可选自定义阶段图标 */
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface InferenceTraceData {
  /** 执行推理的模型 */
  model: InferenceTraceModel;
  /** 推理阶段 */
  steps: InferenceTraceStep[];
  /** 首字延迟时间（毫秒），绘制纵向首字参考虚线并填充底部首字指标 */
  firstToken?: number;
  /** 当前已生成的输出 token 数量 */
  tokens?: number;
  /** 当前生成速率（tokens/s） */
  speed?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface InferenceTraceLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** 完成态徽章前缀 */
  done: string;
  /** 生成态徽章前缀 */
  running: string;
  /** 底部首字延迟标签 */
  firstToken: string;
  /** 底部生成 token 数标签 */
  tokens: string;
  /** 吞吐速率，参数为已格式化的数值 */
  speed: (value: string) => string;
}

export interface InferenceTraceBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 请求自开始以来的当前时刻（毫秒）；省略时展示全部阶段完成态 */
  now?: number;
  /** 固定时间轴总长度（毫秒）；省略时自动向上取整至整洁刻度 */
  span?: number;
  /** 视觉表面：clean 为轻量精致圆角条，classic 为胶囊徽章与圆润条带 */
  surface?: InferenceTraceSurface;
  /** 覆盖时长格式化（徽章、阶段耗时、首字延迟） */
  formatDuration?: (ms: number) => string;
  /** 覆盖数值格式化（输出 token 数、吞吐速率） */
  formatValue?: (value: number, decimals: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<InferenceTraceLabels>;
}

export type InferenceTraceProps<TSource = InferenceTraceData> = InferenceTraceBaseProps &
  DataSourceProps<InferenceTraceData, TSource>;
const DEFAULT_KIND_ICONS: Record<InferenceTraceStepKind, ReactNode> = {
  load: <Cpu className="size-3.5" aria-hidden="true" />,
  tokenize: <Type className="size-3.5" aria-hidden="true" />,
  prefill: <ArrowRightToLine className="size-3.5" aria-hidden="true" />,
  cache: <Database className="size-3.5" aria-hidden="true" />,
  decode: <AlignLeft className="size-3.5" aria-hidden="true" />,
  stream: <Activity className="size-3.5" aria-hidden="true" />,
  other: <CircleDot className="size-3.5" aria-hidden="true" />,
};

const TraceAxisHeader = ({ ticks }: { ticks: AxisTick[] }) => (
  <div className={cn(itrcGridCols, "hidden @min-[26.25rem]/itrc:grid pb-1")} aria-hidden="true">
    <span />
    <div className="relative h-4">
      {ticks.map((tick, index) => {
        const isLast = index === ticks.length - 1;
        return (
          <span
            key={tick.ms}
            style={isLast ? { right: 0 } : { left: `${tick.pct}%` }}
            className={cn(
              "absolute top-0 whitespace-nowrap text-[11px] leading-none text-muted-foreground tabular-nums",
              index === 0 || isLast ? "translate-x-0" : "-translate-x-1/2",
            )}
          >
            {tick.label}
          </span>
        );
      })}
    </div>
    <span />
  </div>
);

const StepTrackBar = ({ item, reducedMotion }: { item: ComputedStep; reducedMotion: boolean }) => {
  if (item.state === "waiting") return null;
  const isRunning = item.state === "running";
  return (
    <div
      data-slot="inference-trace-bar"
      data-kind={item.kind}
      data-state={item.state}
      style={{
        left: `${item.leftPct}%`,
        width: `${item.widthPct}%`,
        ...STEP_BAR_STYLE[item.kind],
      }}
      className={cn(itrcBarBase, "absolute top-1/2 -translate-y-1/2")}
    >
      {isRunning && !reducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "220%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 right-0 w-0.5 bg-white/85"
          />
        </>
      )}
    </div>
  );
};

const StepTrackCell = ({
  item,
  ticks,
  firstTokenPct,
  reducedMotion,
}: {
  item: ComputedStep;
  ticks: AxisTick[];
  firstTokenPct: number | null;
  reducedMotion: boolean;
}) => (
  <div className={itrcTrackCell}>
    {ticks.map((tick) => (
      <span
        key={tick.ms}
        aria-hidden="true"
        style={tick.pct >= 100 ? { right: 0 } : { left: `${tick.pct}%` }}
        className="pointer-events-none absolute inset-y-0 w-px bg-border/55"
      />
    ))}
    {firstTokenPct !== null && (
      <span
        aria-hidden="true"
        style={{ left: `${firstTokenPct}%` }}
        className="pointer-events-none absolute inset-y-0 z-10 w-px border-l border-dashed border-(--ui-trail)"
      />
    )}
    <StepTrackBar item={item} reducedMotion={reducedMotion} />
  </div>
);

const StepLabelCell = ({ item }: { item: ComputedStep }) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
      {item.step.icon ?? DEFAULT_KIND_ICONS[item.kind]}
    </span>
    <span
      title={item.step.label}
      className={cn(
        "truncate font-medium",
        item.state === "waiting" ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {item.step.label}
    </span>
    {item.step.detail && (
      <span
        title={item.step.detail}
        className="truncate text-xs text-muted-foreground @min-[26.25rem]/itrc:hidden @min-[32.5rem]/itrc:inline"
      >
        {item.step.detail}
      </span>
    )}
  </div>
);

const TraceStepRow = ({
  item,
  ticks,
  firstTokenPct,
  reducedMotion,
  formatDuration,
}: {
  item: ComputedStep;
  ticks: AxisTick[];
  firstTokenPct: number | null;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) => (
  <li
    data-slot="inference-trace-step"
    data-state={item.state}
    data-kind={item.kind}
    className={itrcRow}
  >
    <StepLabelCell item={item} />
    <span
      className={cn(
        "justify-self-end text-xs tabular-nums @min-[26.25rem]/itrc:order-last",
        item.state === "running" ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      {item.state === "waiting" ? "–" : formatDuration(item.elapsedMs)}
    </span>
    <StepTrackCell
      item={item}
      ticks={ticks}
      firstTokenPct={firstTokenPct}
      reducedMotion={reducedMotion}
    />
  </li>
);

const TraceChart = ({
  computed,
  reducedMotion,
  formatDuration,
}: {
  computed: InferenceTraceComputed;
  reducedMotion: boolean;
  formatDuration: (ms: number) => string;
}) => (
  <div data-slot="inference-trace-chart" className="grid grid-cols-1 min-w-0">
    <TraceAxisHeader ticks={computed.ticks} />
    <ul className="m-0 grid grid-cols-1 min-w-0 list-none p-0">
      {computed.steps.map((item) => (
        <TraceStepRow
          key={item.step.id}
          item={item}
          ticks={computed.ticks}
          firstTokenPct={computed.firstTokenPct}
          reducedMotion={reducedMotion}
          formatDuration={formatDuration}
        />
      ))}
    </ul>
  </div>
);
interface AxisTick {
  ms: number;
  label: string;
  pct: number;
}

interface ComputedStep {
  step: InferenceTraceStep;
  kind: InferenceTraceStepKind;
  state: InferenceTraceStepState;
  elapsedMs: number;
  leftPct: number;
  widthPct: number;
}

interface InferenceTraceComputed {
  axisSpan: number;
  ticks: AxisTick[];
  steps: ComputedStep[];
  totalEnd: number;
  effectiveNow: number;
  done: boolean;
  badgeMs: number;
  firstTokenPct: number | null;
  firstTokenReached: boolean;
}

const NICE_TICK_STEPS = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 15000, 30000];

export function formatTraceDuration(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${Math.round(safe)} ms`;
  return `${(safe / 1000).toFixed(2)} s`;
}

export function formatAxisTick(ms: number): string {
  if (ms === 0) return "0";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sec = ms / 1000;
  return Number.isInteger(sec) ? `${sec} s` : `${sec.toFixed(1)} s`;
}

export const DEFAULT_INFERENCE_TRACE_LABELS: InferenceTraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理轨迹",
  title: "推理轨迹",
  done: "已完成",
  running: "生成中",
  firstToken: "首字延迟",
  tokens: "输出 Token",
  speed: (value) => `${value} tok/s`,
};

/** 默认数值格式：千分位分组并固定小数位，可经 formatValue 覆盖 */
export function formatTraceValue(value: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.max(0, value));
}

function pickTickInterval(targetMax: number): number {
  const raw = Math.max(1, targetMax) / 3;
  for (const candidate of NICE_TICK_STEPS) {
    if (candidate >= raw) return candidate;
  }
  return Math.ceil(raw / 10000) * 10000;
}

export function computeAxisMetrics(
  steps: readonly InferenceTraceStep[],
  span?: number,
  firstToken?: number,
): { axisSpan: number; ticks: AxisTick[] } {
  const dataMax = Math.max(
    100,
    firstToken ?? 0,
    ...steps.map((step) => Math.max(step.start, step.end)),
  );
  const interval = pickTickInterval(span && span > 0 ? span : dataMax);
  const axisSpan =
    span && span > 0 ? span : Math.max(interval, Math.ceil(dataMax / interval) * interval);

  const ticks: AxisTick[] = [];
  const stepSize = pickTickInterval(axisSpan);
  for (let ms = 0; ms < axisSpan; ms += stepSize) {
    ticks.push({ ms, label: formatAxisTick(ms), pct: (ms / axisSpan) * 100 });
  }
  const last = ticks.at(-1);
  if (!last || last.ms < axisSpan) {
    ticks.push({ ms: axisSpan, label: formatAxisTick(axisSpan), pct: 100 });
  }
  return { axisSpan, ticks };
}

function computeStepItem(step: InferenceTraceStep, now: number, axisSpan: number): ComputedStep {
  const kind: InferenceTraceStepKind = step.kind ?? "other";
  const safeStart = Math.max(0, step.start);
  const safeEnd = Math.max(safeStart, step.end);
  let state: InferenceTraceStepState = "done";
  if (now < safeStart) state = "waiting";
  else if (now < safeEnd) state = "running";

  const reachedEnd = Math.min(now, safeEnd);
  const elapsedMs = state === "waiting" ? 0 : Math.max(0, reachedEnd - safeStart);
  const leftPct = Math.min(100, (safeStart / axisSpan) * 100);
  const widthPct = state === "waiting" ? 0 : Math.min(100 - leftPct, (elapsedMs / axisSpan) * 100);

  return { step, kind, state, elapsedMs, leftPct, widthPct };
}

export function buildInferenceTraceModel(params: {
  steps: readonly InferenceTraceStep[];
  now?: number;
  span?: number;
  firstToken?: number;
}): InferenceTraceComputed {
  const { steps, now, span, firstToken } = params;
  const totalEnd = steps.reduce((acc, s) => Math.max(acc, s.end), 0);
  const effectiveNow = now ?? totalEnd;
  const done = steps.length > 0 && effectiveNow >= totalEnd;
  const badgeMs = done ? totalEnd : Math.max(0, effectiveNow);
  const { axisSpan, ticks } = computeAxisMetrics(steps, span, firstToken);
  const computedSteps = steps.map((step) => computeStepItem(step, effectiveNow, axisSpan));
  const firstTokenPct =
    firstToken !== undefined && firstToken >= 0
      ? Math.min(100, (firstToken / axisSpan) * 100)
      : null;
  const firstTokenReached = firstToken !== undefined && effectiveNow >= firstToken;

  return {
    axisSpan,
    ticks,
    steps: computedSteps,
    totalEnd,
    effectiveNow,
    done,
    badgeMs,
    firstTokenPct,
    firstTokenReached,
  };
}
/** 渲染所需的文案与格式化 */
interface TraceView {
  labels: InferenceTraceLabels;
  formatDuration: (ms: number) => string;
  formatValue: (value: number, decimals: number) => string;
  reducedMotion: boolean;
}

const TraceStatusBadge = ({
  computed,
  view: { labels, reducedMotion, formatDuration },
}: {
  computed: InferenceTraceComputed;
  view: TraceView;
}) => (
  <span
    data-slot="inference-trace-status"
    data-done={computed.done ? "true" : "false"}
    className={cn(itrcBadge, computed.done ? itrcBadgeDone : itrcBadgeRunning)}
  >
    {computed.done ? (
      <motion.span
        key="done-icon"
        initial={reducedMotion ? false : { scale: 0.65, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 24 }
        }
        className="inline-flex items-center"
      >
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      </motion.span>
    ) : (
      <LoaderCircle
        className="size-3.5 animate-spin text-(--ui-trail) motion-reduce:animate-none"
        aria-hidden="true"
      />
    )}
    <span>
      {computed.done ? labels.done : labels.running} {formatDuration(computed.badgeMs)}
    </span>
  </span>
);

const TraceHeader = ({
  model,
  fallbackName,
  computed,
  view,
}: {
  model?: InferenceTraceModel;
  fallbackName: string;
  computed: InferenceTraceComputed | null;
  view: TraceView;
}) => (
  <div data-slot="inference-trace-header" className={itrcHeader}>
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={itrcIconBox} aria-hidden="true">
        {model?.icon ?? <Cpu className="size-4 text-(--ui-trail)" />}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground group-data-[surface=clean]/itrc:font-medium">
          {model?.name ?? fallbackName}
        </p>
        {model?.detail && <p className="truncate text-xs text-muted-foreground">{model.detail}</p>}
      </div>
    </div>
    {computed && <TraceStatusBadge computed={computed} view={view} />}
  </div>
);

const TraceSummaryBar = ({
  computed,
  firstToken,
  tokens,
  speed,
  view: { labels, formatDuration, formatValue },
}: {
  computed: InferenceTraceComputed;
  firstToken?: number | undefined;
  tokens?: number | undefined;
  speed?: number | undefined;
  view: TraceView;
}) => {
  const showFt = computed.firstTokenReached && firstToken !== undefined;
  const showSpeed = computed.firstTokenReached && speed !== undefined && speed > 0;
  const showTokens = computed.firstTokenReached && tokens !== undefined;

  return (
    <div data-slot="inference-trace-summary" className={itrcSummary}>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-px border-l border-dashed border-(--ui-trail)"
        />
        <span className="text-muted-foreground">{labels.firstToken}</span>
        <span className="font-semibold text-foreground">
          {showFt ? formatDuration(firstToken) : "–"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="flex items-center gap-1.5">
          <Gauge className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="font-semibold text-foreground">
            {showSpeed ? labels.speed(formatValue(speed, 1)) : "–"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">{labels.tokens}</span>
          <span className="font-semibold text-foreground">
            {showTokens ? formatValue(tokens, 0) : "–"}
          </span>
        </div>
      </div>
    </div>
  );
};
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: InferenceTraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    span: _span,
    surface: _surface,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useTraceView({ labels, formatDuration, formatValue }: InferenceTraceBaseProps): TraceView {
  const reducedMotion = Boolean(useReducedMotion());
  const merged = useMemo(() => ({ ...DEFAULT_INFERENCE_TRACE_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    formatDuration: formatDuration ?? formatTraceDuration,
    formatValue: formatValue ?? formatTraceValue,
    reducedMotion,
  };
}

function TraceBody({
  props,
  status,
  data,
  settled,
  view,
}: {
  props: InferenceTraceBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  data: InferenceTraceData | undefined;
  settled: ReturnType<typeof buildInferenceTraceModel> | null;
  view: TraceView;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={5}
    >
      {settled && data && (
        <>
          <TraceChart
            computed={settled}
            reducedMotion={view.reducedMotion}
            formatDuration={view.formatDuration}
          />
          <TraceSummaryBar
            computed={settled}
            firstToken={data.firstToken}
            tokens={data.tokens}
            speed={data.speed}
            view={view}
          />
        </>
      )}
    </DataState>
  );
}

export function InferenceTrace<TSource = InferenceTraceData>(props: InferenceTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.steps.length === 0);
  const view = useTraceView(props);
  const { now, span } = props;
  const surface = props.surface ?? "clean";
  const computed = useMemo(
    () =>
      data &&
      buildInferenceTraceModel({ steps: data.steps, now, span, firstToken: data.firstToken }),
    [data, now, span],
  );
  const settled = status === "success" && computed ? computed : null;

  return (
    <article
      aria-label={view.labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="inference-trace"
      data-surface={surface}
      data-status={status}
      data-done={settled ? String(settled.done) : undefined}
      className={cn(itrcRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <TraceHeader
        model={data?.model}
        fallbackName={view.labels.title}
        computed={settled}
        view={view}
      />
      <TraceBody props={props} status={status} data={data} settled={settled} view={view} />
    </article>
  );
}
