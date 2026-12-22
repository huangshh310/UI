// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Trace：智能体推理、工具调用、CI 运行等过程的可展开步骤轨迹。
 * 数据由使用者经 data（或 data + adapter）提供，数据区域带加载 / 空 / 错误状态；
 * 原生 button 承载展开折叠语义与键盘操作；
 * 父行聚合状态不做自动推导，由使用方自行计算后通过节点 status 传入。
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
import { cva } from "class-variance-authority";
import { CheckCircle2, ChevronRight, Circle, CircleX, Loader2 } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const traceRootVariants = cva("flex w-full flex-col gap-0.5 font-sans text-foreground");

export const traceRowVariants = cva(
  "flex items-center gap-0.5 rounded-lg transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      status: {
        pending: "",
        running: "",
        success: "",
        failed: "bg-destructive/6",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceToggleVariants = cva(
  "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 appearance-none rounded-lg border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] text-foreground outline-none select-none hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
);

export const traceBadgeVariants = cva(
  "ml-1 shrink-0 rounded-md border border-solid px-1.5 py-0.5 text-[10px] leading-none font-medium",
  {
    variants: {
      status: {
        pending: "border-border/70 bg-secondary/60 text-muted-foreground",
        running: "border-info/25 bg-info/10 text-info",
        success: "border-success/25 bg-success/10 text-success",
        failed: "border-destructive/25 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceIconVariants = cva("inline-flex size-4 shrink-0 items-center justify-center", {
  variants: {
    status: {
      pending: "text-muted-foreground",
      running: "text-info",
      success: "text-success",
      failed: "text-destructive",
    },
  },
  defaultVariants: {
    status: "pending",
  },
});

export const traceGroupVariants = cva(
  "ml-4 flex flex-col gap-0.5 border-l border-solid border-border/75 pl-2 dark:border-white/12",
);
export type TraceStatus = "pending" | "running" | "success" | "failed";

export interface TraceNode {
  /** 步骤唯一 id，用于展开状态管理 */
  id: string;
  /** 步骤标题 */
  title: ReactNode;
  /** 步骤状态：父行聚合状态由使用方自行计算后传入 */
  status: TraceStatus;
  /** 自定义状态图标，默认按状态渲染内建图标 */
  icon?: ReactNode;
  /** 展开后的详情内容（日志、diff 等） */
  detail?: ReactNode;
  /** 嵌套子步骤（如并行子代理） */
  children?: TraceNode[];
  /** 非受控模式下该节点默认展开 */
  defaultExpanded?: boolean;
  /** 行尾自定义操作区，点击不触发展开 */
  actions?: ReactNode;
}

/** Trace 内部文案：数据状态文案 + 根容器默认名称 + 四种步骤状态徽章 */
export interface TraceLabels extends DataStateLabels {
  /** 未提供 aria-label 时根容器的无障碍名称 */
  region: string;
  /** 排队中徽章 */
  pending: string;
  /** 运行中徽章 */
  running: string;
  /** 成功徽章 */
  success: string;
  /** 失败徽章 */
  failed: string;
}

export interface TraceBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 受控展开的节点 id 列表 */
  expanded?: string[];
  /** 非受控默认展开的节点 id 列表，与节点级 defaultExpanded 合并 */
  defaultExpanded?: string[];
  /** 展开集合变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 覆盖默认文案（状态徽章、根容器名称、加载/空/错误文案） */
  labels?: Partial<TraceLabels>;
}

/** Trace 的 Props：data 为步骤节点数组，或经 adapter 从任意源数据转换 */
export type TraceProps<TSource = TraceNode[]> = TraceBaseProps &
  DataSourceProps<TraceNode[], TSource>;
const CATEGORY_ORDER: readonly RunTraceCategory[] = ["waiting", "thinking", "tool", "retry"];

export const DEFAULT_RUN_TRACE_LABELS: RunTraceLabels = {
  region: "运行瀑布图",
  loading: "正在加载运行瀑布图",
  empty: "暂无运行追踪数据",
  error: "运行瀑布图加载失败",
  retry: "重试",
  viewSwitcher: "切换视角",
  storyTab: "Story",
  stepsTab: "Steps",
  whatItDid: "执行过程",
  stepsHeading: "步骤明细",
  waiting: "等待审批",
  thinking: "模型思考",
  tools: "工具调用",
  retries: "失败重试",
  approve: "批准",
  deny: "拒绝",
  approvalCard: "待审批操作",
  timelineList: "步骤时间轴列表",
  waitingHeadline: (label) => `${label}，`,
  pausedSoFar: (duration) => `已暂停 ${duration}。`,
  runningHeadline: (duration) => `已运行 ${duration}，`,
  failedHeadline: (duration) => `${duration} 后失败，`,
  failedAtStep: (story) => `停在${story}。`,
  dominantShare: (share, category, waitingLabel) => {
    const shareText =
      share === "most" ? "大部分时间用于" : share === "half" ? "约一半时间用于" : "主要耗时在";
    const nameMap: Record<RunTraceCategory, string> = {
      waiting: waitingLabel,
      thinking: "模型思考",
      tool: "工具调用",
      retry: "失败重试",
    };
    return `${shareText}${nameMap[category]}。`;
  },
};

function formatRunDuration(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  if (safe < 1000) return `${safe}ms`;
  return `${(safe / 1000).toFixed(2)}s`;
}

function formatRunCost(amount: number, currency: string): string {
  const symbolMap: Record<string, string> = { USD: "$", EUR: "€", CNY: "¥", GBP: "£" };
  const upper = currency.toUpperCase();
  const symbol = Object.hasOwn(symbolMap, upper) ? symbolMap[upper]! : `${upper} `;
  return `${symbol}${amount.toFixed(3)}`;
}

function formatRunTokens(tokens: number): string {
  const safe = Math.max(0, Math.round(tokens));
  if (safe < 1000) return `${safe} tokens`;
  return `${(safe / 1000).toFixed(1)}k tokens`;
}

function formatExactTokens(tokens: number): string {
  return `${Math.max(0, Math.round(tokens)).toLocaleString("en-US")} tokens`;
}

interface CategoryTotals {
  waiting: number;
  thinking: number;
  tool: number;
  retry: number;
}

interface ComputedRunSpan {
  span: RunTraceSpan;
  segments: RunTraceSegment[];
  durationMs: number;
}

interface ComputedRunModel {
  totalMs: number;
  playheadMs: number | null;
  totalTokens: number;
  totalCost: number;
  totals: CategoryTotals;
  visibleSpans: ComputedRunSpan[];
  approvalSpan: RunTraceSpan | null;
  failedSpan: RunTraceSpan | null;
  dominantCategory: RunTraceCategory;
  dominantRatio: number;
}

function resolveSpanEnd(span: RunTraceSpan, fallbackEnd: number): number {
  if (typeof span.end === "number") return Math.max(span.start, span.end);
  return Math.max(span.start, fallbackEnd);
}

function resolveSpanSegments(span: RunTraceSpan, endMs: number): RunTraceSegment[] {
  if (span.segments && span.segments.length > 0) return span.segments;
  return [{ start: span.start, end: endMs, category: span.category }];
}

function accumulateTotals(spans: RunTraceSpan[], fallbackEnd: number): CategoryTotals {
  const totals: CategoryTotals = { waiting: 0, thinking: 0, tool: 0, retry: 0 };
  for (const span of spans) {
    if (span.subagent) continue;
    const endMs = resolveSpanEnd(span, fallbackEnd);
    for (const seg of resolveSpanSegments(span, endMs)) {
      totals[seg.category] += Math.max(0, seg.end - seg.start);
    }
  }
  return totals;
}

function findDominantCategory(
  totals: CategoryTotals,
  totalMs: number,
): {
  category: RunTraceCategory;
  ratio: number;
} {
  let best: RunTraceCategory = "thinking";
  let bestValue = -1;
  for (const cat of CATEGORY_ORDER) {
    if (totals[cat] > bestValue) {
      bestValue = totals[cat];
      best = cat;
    }
  }
  return { category: best, ratio: totalMs > 0 ? Math.max(0, bestValue) / totalMs : 0 };
}

function findLastFailedSpan(spans: RunTraceSpan[]): RunTraceSpan | null {
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    if (spans[i]?.status === "failed") return spans[i]!;
  }
  return null;
}

function collectVisibleSpans({
  spans,
  view,
  approvalId,
  fallbackEnd,
}: {
  spans: RunTraceSpan[];
  view: RunTraceView;
  approvalId: string | null;
  fallbackEnd: number;
}): ComputedRunSpan[] {
  const list: ComputedRunSpan[] = [];
  for (const span of spans) {
    if (view === "story" && span.storyHidden) continue;
    if (approvalId && span.id === approvalId) continue;
    const endMs = resolveSpanEnd(span, fallbackEnd);
    list.push({
      span,
      segments: resolveSpanSegments(span, endMs),
      durationMs: Math.max(0, endMs - span.start),
    });
  }
  return list;
}

function resolveRunWindow(data: RunTraceData) {
  const maxSpanEnd = data.spans.reduce((acc, s) => Math.max(acc, s.end ?? s.start), 0);
  const isLive = data.status === "running" || data.status === "waiting";
  const playheadMs = isLive ? (data.nowMs ?? maxSpanEnd) : null;
  const totalMs = Math.max(1, data.durationMs ?? Math.max(maxSpanEnd, playheadMs ?? 0));
  return { playheadMs, totalMs, fallbackEnd: playheadMs ?? totalMs };
}

function buildRunTraceModel(data: RunTraceData, view: RunTraceView): ComputedRunModel {
  const { playheadMs, totalMs, fallbackEnd } = resolveRunWindow(data);
  const totals = accumulateTotals(data.spans, fallbackEnd);
  const totalTokens = data.spans.reduce((acc, s) => acc + (s.tokens ?? 0), 0);
  const totalCost = data.spans.reduce((acc, s) => acc + (s.cost ?? 0), 0);
  const approvalSpan =
    data.status === "waiting" ? (data.spans.find((s) => s.status === "waiting") ?? null) : null;
  const visibleSpans = collectVisibleSpans({
    spans: data.spans,
    view,
    approvalId: approvalSpan?.id ?? null,
    fallbackEnd,
  });
  const dominant = findDominantCategory(totals, totalMs);

  return {
    totalMs,
    playheadMs,
    totalTokens,
    totalCost,
    totals,
    visibleSpans,
    approvalSpan,
    failedSpan: findLastFailedSpan(data.spans),
    dominantCategory: dominant.category,
    dominantRatio: dominant.ratio,
  };
}
const CATEGORIES: readonly RunTraceCategory[] = ["waiting", "thinking", "tool", "retry"];

const CATEGORY_SWATCH: Record<RunTraceCategory, string> = {
  waiting: "var(--ui-warning)",
  thinking: "var(--ui-trail)",
  tool: "var(--ui-muted-foreground)",
  retry: "var(--ui-destructive)",
};

function resolveCategoryName(
  cat: RunTraceCategory,
  labels: RunTraceLabels,
  waitingLabel: string,
): string {
  if (cat === "waiting") return waitingLabel;
  if (cat === "thinking") return labels.thinking;
  if (cat === "tool") return labels.tools;
  return labels.retries;
}

/** 顶部元信息与 Story / Steps 视图切换器 */
function RunTraceHeader({
  data,
  model,
  view,
  currency,
  labels,
  formatCost,
  formatTokens,
  onViewChange,
}: {
  data: RunTraceData;
  model: ComputedRunModel;
  view: RunTraceView;
  currency: string;
  labels: RunTraceLabels;
  formatCost: (amount: number, currency: string) => string;
  formatTokens: (tokens: number) => string;
  onViewChange: (next: RunTraceView) => void;
}) {
  const meta = [data.title.toUpperCase(), data.runId.toUpperCase()];
  if (model.totalCost > 0) meta.push(formatCost(model.totalCost, currency));
  if (model.totalTokens > 0) meta.push(formatTokens(model.totalTokens));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="min-w-0 truncate font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
        {meta.join(" · ")}
      </p>
      <div role="tablist" aria-label={labels.viewSwitcher} className={rtrViewTabs}>
        <button
          type="button"
          role="tab"
          aria-selected={view === "story"}
          onClick={() => onViewChange("story")}
          className={rtrViewTab}
        >
          {labels.storyTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "steps"}
          onClick={() => onViewChange("steps")}
          className={rtrViewTab}
        >
          {labels.stepsTab}
        </button>
      </div>
    </div>
  );
}

/** 动态双色叙事主标题 */
function RunTraceHeadline({
  data,
  model,
  waitingLabel,
  labels,
  formatDuration,
}: {
  data: RunTraceData;
  model: ComputedRunModel;
  waitingLabel: string;
  labels: RunTraceLabels;
  formatDuration: (ms: number) => string;
}) {
  if (data.headline) {
    return (
      <h3 className="mt-2 text-[18px] font-semibold tracking-[-0.02em] text-foreground">
        {data.headline}
      </h3>
    );
  }
  const share =
    model.dominantRatio >= 0.58 ? "most" : model.dominantRatio >= 0.36 ? "half" : "part";
  let lead = `${formatDuration(model.totalMs)}，`;
  let tail = labels.dominantShare(share, model.dominantCategory, waitingLabel);

  if (data.status === "waiting") {
    lead = labels.waitingHeadline(waitingLabel);
    tail = labels.pausedSoFar(formatDuration(model.totals.waiting));
  } else if (data.status === "failed") {
    lead = labels.failedHeadline(formatDuration(model.totalMs));
    tail = model.failedSpan ? labels.failedAtStep(model.failedSpan.story) : "";
  } else if (data.status === "running") {
    lead = labels.runningHeadline(formatDuration(model.playheadMs ?? model.totalMs));
  }

  return (
    <h3
      data-slot="run-trace-headline"
      className="mt-2 truncate text-[17px] leading-snug font-semibold tracking-[-0.02em] text-foreground"
    >
      <span>{lead}</span>
      {tail && <span className="font-normal text-muted-foreground">{tail}</span>}
    </h3>
  );
}

function TexturePatternDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <pattern
        id={`${uid}-waiting`}
        width="7"
        height="7"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="7" height="7" fill="var(--ui-warning)" fillOpacity="0.14" />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="7"
          stroke="var(--ui-warning)"
          strokeWidth="2.2"
          strokeOpacity="0.82"
        />
      </pattern>
      {(["thinking", "tool", "retry"] as const).map((cat) => (
        <pattern key={cat} id={`${uid}-${cat}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.16" />
          <circle cx="1.5" cy="1.8" r="0.95" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.72" />
          <circle cx="5.4" cy="2.6" r="0.8" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.52" />
          <circle cx="3.2" cy="5.8" r="0.9" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.65" />
          <circle cx="6.8" cy="6.4" r="0.75" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.45" />
        </pattern>
      ))}
    </defs>
  );
}

function buildSummarySlices(
  totals: CategoryTotals,
  totalMs: number,
): { cat: RunTraceCategory; x: number; width: number }[] {
  const sum = CATEGORIES.reduce((acc, c) => acc + totals[c], 0);
  const denom = Math.max(1, Math.max(totalMs, sum));
  const result: { cat: RunTraceCategory; x: number; width: number }[] = [];
  let cursor = 0;
  for (const cat of CATEGORIES) {
    if (totals[cat] <= 0) continue;
    const width = (totals[cat] / denom) * 100;
    result.push({ cat, x: cursor, width });
    cursor += width;
  }
  return result;
}

interface SummaryBarProps {
  totals: CategoryTotals;
  totalMs: number;
  waitingLabel: string;
  labels: RunTraceLabels;
  formatDuration: (ms: number) => string;
}

/** 聚合耗时分布纹理条与图例 */
function RunTraceSummaryBar({
  totals,
  totalMs,
  waitingLabel,
  labels,
  formatDuration,
}: SummaryBarProps) {
  const uid = useId();
  const slices = buildSummarySlices(totals, totalMs);

  return (
    <div className="mt-3">
      <svg
        aria-hidden="true"
        data-slot="run-trace-summary-bar"
        viewBox="0 0 100 14"
        preserveAspectRatio="none"
        className="block h-3.5 w-full overflow-hidden rounded-[5px] bg-muted/85 dark:bg-white/8"
      >
        <TexturePatternDefs uid={uid} />
        {slices.map((s) => (
          <rect
            key={s.cat}
            x={s.x}
            y={0}
            width={Math.max(0.6, s.width)}
            height={14}
            fill={`url(#${uid}-${s.cat})`}
          />
        ))}
      </svg>

      <div
        data-slot="run-trace-legend"
        className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs"
      >
        {slices.map((s) => (
          <span key={s.cat} className="inline-flex items-center gap-1.5 text-foreground">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: CATEGORY_SWATCH[s.cat] }}
            />
            <span>{resolveCategoryName(s.cat, labels, waitingLabel)}</span>
            <span className="font-mono text-muted-foreground">{formatDuration(totals[s.cat])}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
const STATUS_DOT_COLOR: Record<RunTraceSpanStatus, string> = {
  done: "var(--ui-success)",
  running: "var(--ui-trail)",
  waiting: "var(--ui-warning)",
  failed: "var(--ui-destructive)",
};

function segmentStyle(
  category: RunTraceCategory,
  leftPct: number,
  widthPct: number,
): CSSProperties {
  const base: CSSProperties = {
    left: `${leftPct}%`,
    width: `${Math.max(widthPct, 2)}%`,
  };
  if (category === "waiting") {
    return {
      ...base,
      backgroundImage:
        "repeating-linear-gradient(135deg, var(--ui-warning) 0 2px, transparent 2px 5px)",
    };
  }
  const colorMap: Record<Exclude<RunTraceCategory, "waiting">, string> = {
    thinking: "var(--ui-trail)",
    tool: "var(--ui-muted-foreground)",
    retry: "var(--ui-destructive)",
  };
  return { ...base, backgroundColor: colorMap[category] };
}

function SpanTrackBar({
  item,
  totalMs,
  playheadMs,
}: {
  item: ComputedRunSpan;
  totalMs: number;
  playheadMs: number | null;
}) {
  const playheadPct =
    playheadMs !== null ? Math.min(100, Math.max(0, (playheadMs / totalMs) * 100)) : null;

  return (
    <div
      aria-hidden="true"
      className="relative col-span-2 flex h-3.5 items-center @min-[34rem]/rtr:col-span-1"
    >
      <div className="h-px w-full bg-border dark:bg-white/10" />
      {item.span.subagent ? (
        <div
          className="absolute flex h-2.5 items-center border-x border-muted-foreground/70"
          style={{
            left: `${(item.span.start / totalMs) * 100}%`,
            width: `${Math.max((item.durationMs / totalMs) * 100, 3)}%`,
          }}
        >
          <div className="h-px w-full bg-muted-foreground/70" />
        </div>
      ) : (
        item.segments.map((seg, idx) => (
          <span
            key={`${item.span.id}-${idx}`}
            className="absolute h-2 rounded-[3px]"
            style={segmentStyle(
              seg.category,
              (seg.start / totalMs) * 100,
              ((seg.end - seg.start) / totalMs) * 100,
            )}
          />
        ))
      )}
      {playheadPct !== null && (
        <span
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-trail/85"
          style={{ left: `${playheadPct}%` }}
        />
      )}
    </div>
  );
}

function resolveStepSecondary(
  span: RunTraceSpan,
  view: RunTraceView,
  currency: string,
  formatCost: (amount: number, currency: string) => string,
): string | undefined {
  if (view !== "steps") return undefined;
  if (span.detail) return span.detail;
  const parts: string[] = [];
  if (typeof span.tokens === "number" && span.tokens > 0) {
    parts.push(formatExactTokens(span.tokens));
  }
  if (typeof span.cost === "number" && span.cost > 0) parts.push(formatCost(span.cost, currency));
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function SpanLabelCell({
  span,
  view,
  currency,
  formatCost,
}: {
  span: RunTraceSpan;
  view: RunTraceView;
  currency: string;
  formatCost: (amount: number, currency: string) => string;
}) {
  const indentPx = view === "steps" ? Math.min(3, span.depth ?? 0) * 16 : 0;
  const secondary = resolveStepSecondary(span, view, currency, formatCost);
  const titleClass =
    view === "steps"
      ? "shrink-0 font-mono text-[12px] font-medium text-foreground"
      : "truncate text-[13px] text-foreground";

  return (
    <div className="flex min-w-0 items-center gap-2" style={{ paddingLeft: indentPx }}>
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: STATUS_DOT_COLOR[span.status] }}
      />
      <div className="flex min-w-0 items-baseline gap-2 truncate">
        <span className={titleClass}>{view === "steps" ? span.name : span.story}</span>
        {secondary && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">{secondary}</span>
        )}
      </div>
    </div>
  );
}

function TrackColumnHeader({ heading, totalLabel }: { heading: string; totalLabel: string }) {
  return (
    <div
      className={`${rtrTrackRow} border-b border-border/80 pb-1.5 font-mono text-[10.5px] uppercase tracking-[0.05em] text-muted-foreground dark:border-white/10`}
    >
      <span>{heading}</span>
      <div className="hidden items-center justify-between @min-[34rem]/rtr:flex">
        <span>0s</span>
        <span>{totalLabel}</span>
      </div>
      <span className="text-right @min-[34rem]/rtr:invisible">{totalLabel}</span>
    </div>
  );
}

interface RunTraceTracksProps {
  spans: ComputedRunSpan[];
  view: RunTraceView;
  totalMs: number;
  playheadMs: number | null;
  rows: number;
  nameWidth?: number;
  currency: string;
  labels: RunTraceLabels;
  formatDuration: (ms: number) => string;
  formatCost: (amount: number, currency: string) => string;
}

/** 瀑布流步骤列表 */
function RunTraceTracks(props: RunTraceTracksProps) {
  const { spans, view, totalMs, playheadMs, rows, nameWidth, currency, labels } = props;
  const listStyle: CSSProperties = {
    maxHeight: rows * 38,
    ...(nameWidth ? ({ "--rtr-name-w": `${nameWidth}px` } as CSSProperties) : {}),
  };

  return (
    <div className="mt-4">
      <TrackColumnHeader
        heading={view === "steps" ? labels.stepsHeading : labels.whatItDid}
        totalLabel={props.formatDuration(totalMs)}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器需要键盘聚焦
        tabIndex={0}
        aria-label={labels.timelineList}
        className={rtrScrollRegion}
        style={listStyle}
      >
        <ul className="m-0 list-none divide-y divide-border/50 p-0 dark:divide-white/6">
          {spans.map((item) => (
            <li
              key={item.span.id}
              data-slot="run-trace-row"
              data-status={item.span.status}
              className={rtrTrackRow}
            >
              <SpanLabelCell
                span={item.span}
                view={view}
                currency={currency}
                formatCost={props.formatCost}
              />
              <SpanTrackBar item={item} totalMs={totalMs} playheadMs={playheadMs} />
              <span className="col-start-2 row-start-1 text-right font-mono text-[11.5px] text-muted-foreground @min-[34rem]/rtr:col-start-3">
                {props.formatDuration(item.durationMs)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 暂停等待人工确认时的悬浮抬升审批卡片 */
function RunTraceApprovalCard({
  span,
  labels,
  onApprove,
  onDeny,
}: {
  span: RunTraceSpan;
  labels: RunTraceLabels;
  onApprove?: (spanId: string) => void;
  onDeny?: (spanId: string) => void;
}) {
  const title = span.approvalTitle ?? span.story;
  const detail = span.approvalDetail ?? span.detail;

  return (
    <div data-slot="run-trace-approval" className={rtrApprovalCard}>
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-1.5 size-2 shrink-0 rounded-full"
          style={{ backgroundColor: "var(--ui-warning)" }}
        />
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-semibold text-foreground">{title}</p>
          {detail && (
            <p className="mt-0.5 truncate font-mono text-[11.5px] text-muted-foreground">
              {detail}
            </p>
          )}
        </div>
      </div>

      {(onDeny || onApprove) && (
        <div className="flex shrink-0 items-center gap-2">
          {onDeny && (
            <button type="button" className={rtrDenyBtn} onClick={() => onDeny(span.id)}>
              {labels.deny}
            </button>
          )}
          {onApprove && (
            <button type="button" className={rtrApproveBtn} onClick={() => onApprove(span.id)}>
              {labels.approve}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
function nativeArticleProps<TSource>(props: RunTraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    rows: _rows,
    flush: _flush,
    nameWidth: _nameWidth,
    view: _view,
    defaultView: _defaultView,
    waitingLabel: _waitingLabel,
    currency: _currency,
    onViewChange: _onViewChange,
    onApprove: _onApprove,
    onDeny: _onDeny,
    formatDuration: _formatDuration,
    formatCost: _formatCost,
    formatTokens: _formatTokens,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useRunTraceView(props: RunTraceBaseProps) {
  const [uncontrolled, setUncontrolled] = useState<RunTraceView>(props.defaultView ?? "story");
  const view = props.view ?? uncontrolled;
  const onViewChange = props.onViewChange;
  const isControlled = props.view !== undefined;

  const setView = useCallback(
    (next: RunTraceView) => {
      if (!isControlled) setUncontrolled(next);
      onViewChange?.(next);
    },
    [isControlled, onViewChange],
  );
  return { view, setView };
}

interface RunTraceContentProps {
  data: RunTraceData;
  props: RunTraceBaseProps;
  view: RunTraceView;
  onViewChange: (next: RunTraceView) => void;
  labels: typeof DEFAULT_RUN_TRACE_LABELS;
}

function RunTraceContent({ data, props, view, onViewChange, labels }: RunTraceContentProps) {
  const model = useMemo(() => buildRunTraceModel(data, view), [data, view]);
  const currency = props.currency ?? data.currency ?? "USD";
  const waitingLabel = props.waitingLabel ?? labels.waiting;
  const formatDuration = props.formatDuration ?? formatRunDuration;
  const formatCost = props.formatCost ?? formatRunCost;
  const formatTokens = props.formatTokens ?? formatRunTokens;
  const shared = { waitingLabel, labels, formatDuration };

  return (
    <>
      <RunTraceHeader
        data={data}
        model={model}
        view={view}
        currency={currency}
        labels={labels}
        formatCost={formatCost}
        formatTokens={formatTokens}
        onViewChange={onViewChange}
      />
      <RunTraceHeadline data={data} model={model} {...shared} />
      <RunTraceSummaryBar totals={model.totals} totalMs={model.totalMs} {...shared} />
      <RunTraceTracks
        spans={model.visibleSpans}
        view={view}
        totalMs={model.totalMs}
        playheadMs={model.playheadMs}
        rows={props.rows ?? 10}
        nameWidth={props.nameWidth}
        currency={currency}
        labels={labels}
        formatDuration={formatDuration}
        formatCost={formatCost}
      />
      {model.approvalSpan && (
        <RunTraceApprovalCard
          span={model.approvalSpan}
          labels={labels}
          onApprove={props.onApprove}
          onDeny={props.onDeny}
        />
      )}
    </>
  );
}

export function RunTrace<TSource = RunTraceData>(props: RunTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.spans.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_RUN_TRACE_LABELS, ...props.labels }), [props.labels]);
  const { view, setView } = useRunTraceView(props);

  return (
    <article
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-slot="run-trace"
      data-status={status}
      data-run-status={data?.status}
      data-flush={props.flush || undefined}
      className={cn(rtrRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        {status === "success" && data && (
          <RunTraceContent
            data={data}
            props={props}
            view={view}
            onViewChange={setView}
            labels={labels}
          />
        )}
      </DataState>
    </article>
  );
}
type RunTraceStatus = "running" | "waiting" | "done" | "failed";

type RunTraceView = "story" | "steps";

type RunTraceCategory = "waiting" | "thinking" | "tool" | "retry";

type RunTraceSpanStatus = "done" | "running" | "waiting" | "failed";

interface RunTraceSegment {
  /** 相对运行起点的开始毫秒数 */
  start: number;
  /** 相对运行起点的结束毫秒数 */
  end: number;
  /** 该分段所属耗时类别 */
  category: RunTraceCategory;
}

interface RunTraceSpan {
  /** 步骤唯一标识 */
  id: string;
  /** Steps 技术视图中的步骤名（如 fetch_invoice、policy_check） */
  name: string;
  /** Story 业务视图中的自然语言描述 */
  story: string;
  /** 内联副说明（如接口路径、状态码、命中条数或审批明细） */
  detail?: string;
  /** 主耗时类别 */
  category: RunTraceCategory;
  /** 步骤状态 */
  status: RunTraceSpanStatus;
  /** 相对运行起点的开始毫秒数 */
  start: number;
  /** 相对运行起点的结束毫秒数；进行中或等待中可省略 */
  end?: number;
  /** 可选多段轨道（如多次超时重试、等待审批后执行写入） */
  segments?: RunTraceSegment[];
  /** 是否为子代理跨度容器，在轨道上以工字括号呈现 */
  subagent?: boolean;
  /** Steps 视图中的嵌套缩进深度（默认 0） */
  depth?: number;
  /** 是否在 Story 视图中隐藏（用于子代理内部细粒度调用） */
  storyHidden?: boolean;
  /** 该步消耗的 Token 数量 */
  tokens?: number;
  /** 该步产生的费用金额 */
  cost?: number;
  /** 等待审批悬浮卡片标题，缺省取 story */
  approvalTitle?: string;
  /** 等待审批悬浮卡片副说明，缺省取 detail */
  approvalDetail?: string;
}

/** RunTrace 组件数据模型：由使用者提供，或经 adapter 从自有追踪日志转换 */
interface RunTraceData {
  /** 运行任务标题，头部等宽大写展示 */
  title: string;
  /** 本次运行的唯一标识 */
  runId: string;
  /** 运行整体状态 */
  status: RunTraceStatus;
  /** 全部智能体、模型与工具调用步骤 */
  spans: RunTraceSpan[];
  /** 总耗时（毫秒）；缺省时按 spans 最大结束时间推导 */
  durationMs?: number;
  /** 进行中或等待中的当前游标时刻（毫秒），用于绘制游标竖线与暂停时长 */
  nowMs?: number;
  /** 费用币种代码，如 USD、EUR、CNY */
  currency?: string;
  /** 自定义动态主标题；缺省时由状态与耗时占比自动生成 */
  headline?: ReactNode;
}

/** RunTrace 内部生成的全部可见文案 */
interface RunTraceLabels extends DataStateLabels {
  /** 根容器无障碍名称 */
  region: string;
  /** 视图切换器无障碍名称 */
  viewSwitcher: string;
  /** 叙事视角页签名称 */
  storyTab: string;
  /** 技术步骤视角页签名称 */
  stepsTab: string;
  /** Story 视角列标题 */
  whatItDid: string;
  /** Steps 视角列标题 */
  stepsHeading: string;
  /** 等待人工耗时类别名称 */
  waiting: string;
  /** 模型思考耗时类别名称 */
  thinking: string;
  /** 工具调用耗时类别名称 */
  tools: string;
  /** 重试耗时类别名称 */
  retries: string;
  /** 审批批准按钮文案 */
  approve: string;
  /** 审批拒绝按钮文案 */
  deny: string;
  /** 悬浮审批卡片无障碍名称 */
  approvalCard: string;
  /** 轨道滚动画布无障碍名称 */
  timelineList: string;
  /** 暂停主标题前缀 */
  waitingHeadline: (label: string) => string;
  /** 暂停主标题副句 */
  pausedSoFar: (duration: string) => string;
  /** 运行中主标题前缀 */
  runningHeadline: (duration: string) => string;
  /** 失败主标题前缀 */
  failedHeadline: (duration: string) => string;
  /** 失败主标题副句 */
  failedAtStep: (stepStory: string) => string;
  /** 主导耗时说明副句（参数为占比描述与主导类别） */
  dominantShare: (
    share: "most" | "half" | "part",
    category: RunTraceCategory,
    waitingLabel: string,
  ) => string;
}

interface RunTraceBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 列表发生内部滚动前最多展示的行数，默认 10 */
  rows?: number;
  /** 为 true 时无外框平铺填充父容器 */
  flush?: boolean;
  /** 桌面端左侧步骤名称列的最小宽度（像素） */
  nameWidth?: number;
  /** 受控视图模式 */
  view?: RunTraceView;
  /** 非受控初始视图模式，默认 "story" */
  defaultView?: RunTraceView;
  /** 快捷覆盖等待人工类别在标题与图例中的展示文案 */
  waitingLabel?: string;
  /** 覆盖费用币种代码（默认读取 data.currency 或 "USD"） */
  currency?: string;
  /** 视图切换回调 */
  onViewChange?: (view: RunTraceView) => void;
  /** 点击审批卡片批准按钮时触发，未提供时不渲染批准按钮 */
  onApprove?: (spanId: string) => void;
  /** 点击审批卡片拒绝按钮时触发，未提供时不渲染拒绝按钮 */
  onDeny?: (spanId: string) => void;
  /** 覆盖时长格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用金额格式化 */
  formatCost?: (amount: number, currency: string) => string;
  /** 覆盖 Token 数量格式化 */
  formatTokens?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunTraceLabels>;
}

type RunTraceProps<TSource = RunTraceData> = RunTraceBaseProps &
  DataSourceProps<RunTraceData, TSource>;
const rtrRoot = [
  "group/rtr @container/rtr box-border w-full min-w-0 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card p-4 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)]",
  "dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[flush=true]:rounded-none data-[flush=true]:bg-transparent data-[flush=true]:p-0 data-[flush=true]:shadow-none",
].join(" ");

const rtrViewTabs =
  "inline-flex shrink-0 items-center rounded-lg border border-border bg-muted/65 p-0.5 dark:border-white/10";

const rtrViewTab = [
  "cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-2xs",
].join(" ");

const rtrScrollRegion = [
  "overflow-y-auto pr-0.5 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
].join(" ");

const rtrTrackRow = [
  "grid min-w-0 items-center gap-x-3 gap-y-1.5 py-2",
  "grid-cols-[minmax(0,1fr)_auto] @min-[34rem]/rtr:grid-cols-[minmax(var(--rtr-name-w,15rem),1fr)_minmax(7.5rem,11.5rem)_3.5rem]",
].join(" ");

const rtrApprovalCard = [
  "mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-[0_6px_18px_rgba(0,0,0,0.07),0_0_0_1px_var(--ui-border)]",
  "dark:border-white/12 dark:shadow-[0_8px_24px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.08)]",
].join(" ");

const rtrDenyBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

const rtrApproveBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity duration-(--ui-duration-fast)",
  "hover:opacity-90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
].join(" ");
export const DEFAULT_TRACE_LABELS: TraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  region: "步骤轨迹",
  pending: "排队中",
  running: "运行中",
  success: "成功",
  failed: "失败",
};

/** 收集节点级 defaultExpanded 标记（含后代） */
const collectDefaultExpanded = (nodes: readonly TraceNode[], sink: Set<string>) => {
  for (const node of nodes) {
    if (node.defaultExpanded) sink.add(node.id);
    if (node.children) collectDefaultExpanded(node.children, sink);
  }
};

interface ExpandedOptions {
  nodes: readonly TraceNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
}

/**
 * 展开集合的受控与非受控管理。
 * 用户首次切换前，非受控初值随数据推导（数据异步到达后节点级 defaultExpanded 仍生效）。
 */
const useTraceExpanded = ({
  nodes,
  expanded,
  defaultExpanded,
  onExpandedChange,
}: ExpandedOptions) => {
  const [inner, setInner] = useState<string[] | null>(null);
  const initial = useMemo(() => {
    const sink = new Set(defaultExpanded ?? []);
    collectDefaultExpanded(nodes, sink);
    return [...sink];
  }, [nodes, defaultExpanded]);
  const current = expanded ?? inner ?? initial;

  const toggle = (id: string) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    if (expanded === undefined) setInner(next);
    onExpandedChange?.(next);
  };

  return { isExpanded: (id: string) => current.includes(id), toggle };
};
const STATUS_ICONS: Record<TraceStatus, ReactNode> = {
  pending: <Circle aria-hidden="true" className="size-3.5" />,
  running: (
    <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
  ),
  success: <CheckCircle2 aria-hidden="true" className="size-3.5" />,
  failed: <CircleX aria-hidden="true" className="size-3.5" />,
};

interface TraceHeadingProps {
  node: TraceNode;
  expandable: boolean;
  expanded: boolean;
  labels: TraceLabels;
}

/** 行首内容：chevron、状态图标、标题与状态文字徽章（状态不只靠颜色传达） */
const TraceHeading = ({ node, expandable, expanded, labels }: TraceHeadingProps) => (
  <>
    {expandable && (
      <ChevronRight
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          expanded && "rotate-90",
        )}
      />
    )}
    <span className={traceIconVariants({ status: node.status })}>
      {node.icon ?? STATUS_ICONS[node.status]}
    </span>
    <span className="min-w-0 flex-1 truncate">{node.title}</span>
    <span data-slot="trace-badge" className={traceBadgeVariants({ status: node.status })}>
      {labels[node.status]}
    </span>
  </>
);

/** 行渲染共享的上下文：展开查询、切换与文案 */
interface TraceRowContext {
  isExpanded: (id: string) => boolean;
  onToggle: (id: string) => void;
  labels: TraceLabels;
}

interface TraceRegionProps {
  node: TraceNode;
  regionId: string;
  hasChildren: boolean;
  ctx: TraceRowContext;
}

/** 展开区域：详情内容与带缩进参考线的嵌套子步骤 */
const TraceRegion = ({ node, regionId, hasChildren, ctx }: TraceRegionProps) => (
  <div id={regionId} data-slot="trace-region">
    {node.detail && (
      <div
        data-slot="trace-detail"
        className="px-2 pt-0.5 pb-1.5 pl-[34px] text-xs text-muted-foreground"
      >
        {node.detail}
      </div>
    )}
    {hasChildren && (
      <div data-slot="trace-group" className={traceGroupVariants()}>
        {node.children!.map((child) => (
          <TraceRow key={child.id} node={child} ctx={ctx} />
        ))}
      </div>
    )}
  </div>
);

const TraceRow = ({ node, ctx }: { node: TraceNode; ctx: TraceRowContext }) => {
  const regionId = useId();
  const expanded = ctx.isExpanded(node.id);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const expandable = Boolean(node.detail) || hasChildren;
  const heading = (
    <TraceHeading node={node} expandable={expandable} expanded={expanded} labels={ctx.labels} />
  );

  return (
    <div data-slot="trace-node">
      <div
        data-slot="trace-row"
        data-status={node.status}
        className={traceRowVariants({ status: node.status })}
      >
        {expandable ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={regionId}
            className={traceToggleVariants()}
            onClick={() => ctx.onToggle(node.id)}
          >
            {heading}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-1.5 pl-[26px] text-[13px]">
            {heading}
          </div>
        )}
        {node.actions && (
          <div data-slot="trace-actions" className="flex shrink-0 items-center pr-1.5">
            {node.actions}
          </div>
        )}
      </div>
      {expandable && expanded && (
        <TraceRegion node={node} regionId={regionId} hasChildren={hasChildren} ctx={ctx} />
      )}
    </div>
  );
};

const EMPTY_NODES: TraceNode[] = [];

/** 剥离组件自有属性，其余原生属性透传到根 section */
function nativeSectionProps<TSource>(props: TraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function Trace<TSource = TraceNode[]>(props: TraceProps<TSource>) {
  const nodes = useAdaptedData(props) ?? EMPTY_NODES;
  const status = resolveDataStatus(props.status, nodes.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_TRACE_LABELS, ...props.labels }), [props.labels]);
  const { isExpanded, toggle } = useTraceExpanded({
    nodes,
    expanded: props.expanded,
    defaultExpanded: props.defaultExpanded,
    onExpandedChange: props.onExpandedChange,
  });
  const ctx: TraceRowContext = { isExpanded, onToggle: toggle, labels };

  return (
    <section
      data-slot="trace"
      data-status={status}
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      className={cn(traceRootVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {nodes.map((node) => (
          <TraceRow key={node.id} node={node} ctx={ctx} />
        ))}
      </DataState>
    </section>
  );
}
