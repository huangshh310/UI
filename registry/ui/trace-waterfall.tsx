// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TraceWaterfall：用时间轴条带展示一次智能体运行里 LLM、工具与子代理各自花了多久、花了多少钱。
 * 数据由使用者提供（data，可经 adapter 从自有追踪结构转换）；顶部汇总耗时、成本、Token 与调用数，
 * 时间刻度网格贯穿条形区，运行中条带带高光尾迹，live 模式下内部时钟推进 now 线右移；
 * 子代理子树可折叠，每行可展开查看详情，最慢调用带标记；数据区域支持加载 / 空 / 错误状态。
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
import { ChevronDown, ChevronRight, Sparkles, Wrench } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

export const TRACE_WATERFALL_KIND_META: Record<
  TraceWaterfallKind,
  { bar: string; icon: string; dot: string }
> = {
  agent: {
    // 子代理：深色外框 + 斜纹填充，与实心 LLM / 工具条区分
    bar: "border border-solid border-slate-400/70 bg-[repeating-linear-gradient(45deg,var(--color-slate-400)_0px,var(--color-slate-400)_3px,transparent_3px,transparent_7px)] dark:border-slate-300/60",
    icon: "text-violet-600 dark:text-violet-300",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
  llm: {
    bar: "bg-gradient-to-r from-violet-500/85 to-indigo-500/80 dark:from-violet-400/80 dark:to-indigo-400/75",
    icon: "text-violet-600 dark:text-violet-300",
    dot: "bg-palette-purple dark:bg-violet-400",
  },
  tool: {
    bar: "bg-teal-500/85 dark:bg-teal-400/75",
    icon: "text-teal-600 dark:text-teal-300",
    dot: "bg-teal-500 dark:bg-teal-400",
  },
};

export const TRACE_WATERFALL_FAILED_BAR = "bg-palette-red/85 dark:bg-rose-400/80";

export const TRACE_WATERFALL_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 条带类型，决定颜色与行内图标 */
export type TraceWaterfallKind = "agent" | "llm" | "tool";

/** 条带状态 */
export type TraceWaterfallStatus = "running" | "done" | "failed";

/** 一个调用跨度；children 表示嵌套调用 */
export interface TraceWaterfallSpan {
  /** 稳定标识 */
  id: string;
  /** 调用名称 */
  name: string;
  /** 类型 */
  kind: TraceWaterfallKind;
  /** 状态 */
  status: TraceWaterfallStatus;
  /** 开始时间（毫秒时间戳） */
  start: number;
  /** 结束时间；运行中缺省 */
  end?: number;
  /** 一行摘要 */
  detail?: string;
  /** 模型标识 */
  model?: string;
  /** 成本（美元） */
  cost?: number;
  /** 输入 token */
  tokensIn?: number;
  /** 输出 token */
  tokensOut?: number;
  /** 输入预览 */
  input?: string;
  /** 输出预览 */
  output?: string;
  /** 错误信息 */
  error?: string;
  /** 嵌套调用 */
  children?: TraceWaterfallSpan[];
}

/** 组件数据模型：一次运行的根跨度，children 递归表示嵌套调用 */
export type TraceWaterfallData = TraceWaterfallSpan;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TraceWaterfallLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 标题旁的跨度计数徽标 */
  spanCount: (count: number) => string;
  /** live 模式徽标 */
  live: string;
  /** 类型图例与行内读屏文案 */
  agent: string;
  llm: string;
  tool: string;
  /** 状态读屏文案 */
  running: string;
  done: string;
  failed: string;
  /** 统计区 */
  statDuration: string;
  statCost: string;
  statTokens: string;
  statLlmCalls: string;
  statToolCalls: string;
  statErrors: string;
  /** 刻度轴列标题 */
  axisSpan: string;
  axisCost: string;
  /** 最慢调用徽标 */
  slowest: string;
  /** 无成本占位 */
  noCost: string;
  /** 子树折叠按钮的无障碍名称 */
  expandChildren: (name: string) => string;
  collapseChildren: (name: string) => string;
  /** 详情字段 */
  detailModel: string;
  detailCost: string;
  detailTokens: string;
  detailNote: string;
  tokensInOut: (tokensIn: number, tokensOut: number) => string;
  input: string;
  output: string;
}

export interface TraceWaterfallBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 运行中的当前时间；提供后绘制「现在」竖线与运行中条带 */
  now?: number;
  /** 实时模式：内部推进时钟，运行中条带随时间伸长、now 线右移 */
  live?: boolean;
  /** 时间原点；缺省时以根跨度 start 为 0 */
  startedAt?: number;
  /** 受控展开的跨度 id */
  openId?: string;
  /** 非受控初始展开的跨度 id */
  defaultOpenId?: string;
  /** 展开跨度变化时触发 */
  onOpenChange?: (id: string | undefined) => void;
  /** 是否标出最慢调用，默认 true */
  markSlowest?: boolean;
  /** 时间轴最小范围（毫秒），默认 1000 */
  minRange?: number;
  /** 成本格式化，默认美元两位小数 */
  formatCost?: (cost: number) => string;
  /** 时长格式化，默认 ms / s / m 自适应 */
  formatDuration?: (ms: number) => string;
  /** 面板标题，默认 labels.title */
  title?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<TraceWaterfallLabels>;
}

export type TraceWaterfallProps<TSource = TraceWaterfallData> = TraceWaterfallBaseProps &
  DataSourceProps<TraceWaterfallData, TSource>;
/** 条形区的竖向网格线与 now 线，贯穿行的全部高度 */
const TrackLines = ({ range, now }: { range: TraceRange; now?: number }) => {
  const nowPercent = resolveNowPercent(range, now);
  return (
    <>
      {resolveTraceTicks(range).map((tick) => (
        <span
          key={tick.offset}
          aria-hidden="true"
          className="absolute inset-y-0 w-px bg-foreground/7 dark:bg-foreground/10"
          style={{ left: `${tick.percent}%` }}
        />
      ))}
      {nowPercent !== undefined && (
        <span
          data-slot="trace-waterfall-now"
          aria-hidden="true"
          className="absolute inset-y-0 w-px bg-info/70"
          style={{ left: `${nowPercent}%` }}
        >
          <span className="absolute -top-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-info" />
        </span>
      )}
    </>
  );
};

const RowBar = ({
  span,
  range,
  now,
  view,
}: {
  span: TraceWaterfallSpan;
  range: TraceRange;
  now?: number;
  view: TraceView;
}) => {
  const kind = TRACE_WATERFALL_KIND_META[span.kind];
  const bar = resolveSpanBar(span, range, now);
  const duration = (span.end ?? now ?? span.start) - span.start;
  const running = span.status === "running";
  const label =
    span.cost !== undefined && span.cost > 0
      ? `${view.formatDuration(duration)} · ${view.formatCost(span.cost)}`
      : view.formatDuration(duration);
  return (
    <span className="relative block self-stretch">
      <TrackLines range={range} now={now} />
      <span className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2">
        <span
          data-slot="trace-waterfall-bar"
          className={cn(
            "absolute inset-y-0 overflow-hidden rounded-[4px]",
            span.status === "failed" ? TRACE_WATERFALL_FAILED_BAR : kind.bar,
          )}
          style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
        >
          {running && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-4 bg-gradient-to-r from-transparent to-white/55 motion-safe:animate-pulse dark:to-white/35"
            />
          )}
        </span>
        <span
          className="absolute top-1/2 -translate-y-1/2 pl-1.5 font-mono text-[9px] whitespace-nowrap text-muted-foreground tabular-nums"
          style={{ left: `${Math.min(bar.left + bar.width, 100)}%` }}
        >
          {label}
        </span>
      </span>
    </span>
  );
};
export const DEFAULT_TRACE_WATERFALL_LABELS: TraceWaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无追踪数据",
  title: "运行追踪",
  spanCount: (count) => `${count} 跨度`,
  live: "实时",
  agent: "代理",
  llm: "LLM",
  tool: "工具",
  running: "运行中",
  done: "已完成",
  failed: "失败",
  statDuration: "耗时",
  statCost: "成本",
  statTokens: "Token",
  statLlmCalls: "LLM 调用",
  statToolCalls: "工具调用",
  statErrors: "错误",
  axisSpan: "跨度",
  axisCost: "费用",
  slowest: "最慢",
  noCost: "—",
  expandChildren: (name) => `展开子调用 ${name}`,
  collapseChildren: (name) => `收起子调用 ${name}`,
  detailModel: "模型",
  detailCost: "成本",
  detailTokens: "Token",
  detailNote: "说明",
  tokensInOut: (tokensIn, tokensOut) => `${tokensIn} 入 / ${tokensOut} 出`,
  input: "input",
  output: "output",
};

/** 各部件共享的展示配置：文案与格式化 */
interface TraceView {
  labels: TraceWaterfallLabels;
  formatCost: (cost: number) => string;
  formatDuration: (ms: number) => string;
}
const KINDS: TraceWaterfallKind[] = ["agent", "llm", "tool"];

const HeaderPill = ({ children, muted }: { children: ReactNode; muted?: boolean }) => (
  <span
    className={cn(
      "rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] tabular-nums",
      muted ? "text-muted-foreground" : "text-foreground",
    )}
  >
    {children}
  </span>
);

const HeaderLegend = ({ live, view }: { live: boolean; view: TraceView }) => (
  <div className="flex flex-wrap items-center gap-2">
    {KINDS.map((kind) => (
      <span key={kind} className="inline-flex items-center gap-1 text-[9px] text-muted-foreground">
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", TRACE_WATERFALL_KIND_META[kind].dot)}
        />
        {view.labels[kind]}
      </span>
    ))}
    {live && (
      <span className="inline-flex items-center gap-1 rounded-full bg-info/10 px-2 py-0.5 text-[10px] font-medium text-info">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-info motion-safe:animate-pulse"
        />
        {view.labels.live}
      </span>
    )}
  </div>
);

/** 标题栏：非成功态下仍保持可见，仅省略依赖数据的计数与成本徽标 */
const TraceHeader = ({
  title,
  titleId,
  summary,
  live,
  view,
}: {
  title: ReactNode;
  titleId: string;
  summary?: TraceSummary;
  live: boolean;
  view: TraceView;
}) => (
  <header
    data-slot="trace-waterfall-header"
    className="flex flex-wrap items-center justify-between gap-2 px-0.5"
  >
    <div className="flex min-w-0 items-center gap-1.5">
      <TracePixelStar className="text-info" />
      <h2
        id={titleId}
        className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      {summary && (
        <>
          <HeaderPill muted>{view.labels.spanCount(summary.totalSpans)}</HeaderPill>
          <HeaderPill>{view.formatCost(summary.stats.cost)}</HeaderPill>
        </>
      )}
    </div>
    <HeaderLegend live={live} view={view} />
  </header>
);

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-muted/50 px-2.5 py-2 dark:bg-white/[0.035]">
    <dt className="m-0 text-[9px] font-medium tracking-wide text-muted-foreground uppercase">
      {label}
    </dt>
    <dd className="m-0 truncate text-[15px] leading-tight font-semibold text-foreground tabular-nums">
      {value}
    </dd>
  </div>
);

const TraceStatsBar = ({
  stats,
  duration,
  view,
}: {
  stats: TraceStats;
  duration: number;
  view: TraceView;
}) => {
  const { labels } = view;
  return (
    <dl data-slot="trace-waterfall-stats" className="m-0 grid grid-cols-3 gap-1.5 @xl:grid-cols-6">
      <Stat label={labels.statDuration} value={view.formatDuration(duration)} />
      <Stat label={labels.statCost} value={view.formatCost(stats.cost)} />
      <Stat label={labels.statTokens} value={formatTraceTokens(stats.tokensIn + stats.tokensOut)} />
      <Stat label={labels.statLlmCalls} value={`${stats.llm}`} />
      <Stat label={labels.statToolCalls} value={`${stats.tool}`} />
      <Stat label={labels.statErrors} value={`${stats.errors}`} />
    </dl>
  );
};

/** 时间刻度标签行：与下方行共用三栏网格，刻度文本对齐竖向网格线 */
const TraceAxis = ({ range, view }: { range: TraceRange; view: TraceView }) => (
  <div
    aria-hidden="true"
    data-slot="trace-waterfall-axis"
    className={cn("grid items-end gap-2 px-1 text-[9px] text-muted-foreground", TRACE_GRID)}
  >
    <span className="font-medium tracking-wide uppercase">{view.labels.axisSpan}</span>
    <span className="relative h-3.5">
      {resolveTraceTicks(range).map((tick) => (
        <span
          key={tick.offset}
          className="absolute top-0 font-mono tabular-nums"
          style={{
            left: `${tick.percent}%`,
            transform: tick.percent === 0 ? "none" : "translateX(-50%)",
          }}
        >
          {view.formatDuration(tick.offset)}
        </span>
      ))}
    </span>
    <span className="text-right font-medium tracking-wide uppercase">{view.labels.axisCost}</span>
  </div>
);

type TraceBodyProps = Pick<
  TraceWaterfallBaseProps,
  | "now"
  | "startedAt"
  | "live"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "markSlowest"
  | "minRange"
> & { root: TraceWaterfallSpan; summary: TraceSummary; view: TraceView };

/** 面板主体（成功态）：统计、刻度轴与行列表按三段纵向排布 */
const TraceBody = ({ view, ...options }: TraceBodyProps) => {
  const state = useTraceWaterfall(options);
  return (
    <>
      <TraceStatsBar stats={state.stats} duration={state.duration} view={view} />
      <TraceAxis range={state.range} view={view} />
      <TraceRows
        rows={state.rows}
        range={state.range}
        now={state.effectiveNow}
        activeOpenId={state.activeOpenId}
        slowestId={state.slowestId}
        collapsed={state.collapsed}
        onToggle={state.toggle}
        onCollapseToggle={state.toggleCollapsed}
        view={view}
      />
    </>
  );
};
const KindIcon = ({ span }: { span: TraceWaterfallSpan }) => {
  const meta = TRACE_WATERFALL_KIND_META[span.kind];
  if (span.kind === "agent") return <TracePixelStar className={cn("size-3", meta.icon)} />;
  if (span.kind === "llm")
    return <Sparkles aria-hidden="true" className={cn("size-3 shrink-0", meta.icon)} />;
  return <Wrench aria-hidden="true" className={cn("size-3 shrink-0", meta.icon)} />;
};

const CollapseToggle = ({
  span,
  collapsed,
  onCollapseToggle,
  view,
}: {
  span: TraceWaterfallSpan;
  collapsed: boolean;
  onCollapseToggle: () => void;
  view: TraceView;
}) => {
  if (!span.children?.length) return <span aria-hidden="true" className="size-4 shrink-0" />;
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      aria-label={
        collapsed ? view.labels.expandChildren(span.name) : view.labels.collapseChildren(span.name)
      }
      onClick={onCollapseToggle}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        TRACE_WATERFALL_FOCUS_RING,
      )}
    >
      {collapsed ? (
        <ChevronRight aria-hidden="true" className="size-3" />
      ) : (
        <ChevronDown aria-hidden="true" className="size-3" />
      )}
    </button>
  );
};

/** 折叠后的 +N 后代徽标与最慢标记 */
const RowBadges = ({
  flat,
  collapsed,
  slowest,
  label,
}: {
  flat: FlatTraceSpan;
  collapsed: boolean;
  slowest: boolean;
  label: string;
}) => (
  <>
    {collapsed && flat.descendants > 0 && (
      <span className="shrink-0 rounded-full bg-muted px-1 py-0.5 font-mono text-[8px] text-muted-foreground tabular-nums">
        +{flat.descendants}
      </span>
    )}
    {slowest && (
      <span className="shrink-0 rounded-full bg-palette-amber/14 px-1 py-0.5 text-[8px] font-medium text-amber-800 dark:bg-palette-amber/18 dark:text-amber-200">
        {label}
      </span>
    )}
  </>
);

interface NameCellProps {
  flat: FlatTraceSpan;
  open: boolean;
  slowest: boolean;
  collapsed: boolean;
  detailsId: string;
  details: boolean;
  onToggle: () => void;
  onCollapseToggle: () => void;
  view: TraceView;
}

const NameButton = ({
  span,
  open,
  detailsId,
  details,
  onToggle,
  view,
}: {
  span: TraceWaterfallSpan;
  open: boolean;
  detailsId: string;
  details: boolean;
  onToggle: () => void;
  view: TraceView;
}) => (
  <button
    type="button"
    aria-expanded={details ? open : undefined}
    aria-controls={details ? detailsId : undefined}
    onClick={onToggle}
    className={cn(
      "flex min-w-0 flex-1 cursor-pointer items-baseline gap-1.5 truncate rounded border-0 bg-transparent p-0 text-left",
      TRACE_WATERFALL_FOCUS_RING,
    )}
  >
    <span
      className={cn(
        "min-w-0 truncate text-[11px] text-foreground",
        span.kind === "agent" ? "font-semibold" : "font-medium",
      )}
    >
      {span.name}
    </span>
    <span className="sr-only">
      {view.labels[span.kind]} · {view.labels[span.status]}
    </span>
    {span.model && (
      <span className="hidden truncate text-[9px] text-muted-foreground @sm:inline">
        {span.model}
      </span>
    )}
  </button>
);

const NameCell = ({
  flat,
  open,
  slowest,
  collapsed,
  detailsId,
  details,
  onToggle,
  onCollapseToggle,
  view,
}: NameCellProps) => {
  const { span } = flat;
  return (
    <span
      className="flex min-w-0 items-center gap-1"
      style={{ paddingLeft: `${flat.depth * 14}px` }}
    >
      <CollapseToggle
        span={span}
        collapsed={collapsed}
        onCollapseToggle={onCollapseToggle}
        view={view}
      />
      <KindIcon span={span} />
      <NameButton
        span={span}
        open={open}
        detailsId={detailsId}
        details={details}
        onToggle={onToggle}
        view={view}
      />
      <RowBadges flat={flat} collapsed={collapsed} slowest={slowest} label={view.labels.slowest} />
    </span>
  );
};

const BarAndCost = ({
  span,
  range,
  now,
  view,
}: {
  span: TraceWaterfallSpan;
  range: TraceRange;
  now?: number;
  view: TraceView;
}) => (
  <>
    <RowBar span={span} range={range} now={now} view={view} />
    <span className="self-center text-right font-mono text-[10px] text-muted-foreground tabular-nums">
      {span.cost !== undefined && span.cost > 0 ? view.formatCost(span.cost) : view.labels.noCost}
    </span>
  </>
);

const TraceRow = ({
  flat,
  range,
  now,
  open,
  slowest,
  collapsed,
  onToggle,
  onCollapseToggle,
  view,
}: {
  flat: FlatTraceSpan;
  range: TraceRange;
  now?: number;
  open: boolean;
  slowest: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onCollapseToggle: () => void;
  view: TraceView;
}) => {
  const { span } = flat;
  const detailsId = useId();
  const details = hasTraceDetails(span);
  return (
    <li className="m-0 flex list-none flex-col">
      <div
        className={cn(
          "group grid w-full items-stretch gap-2 rounded-lg px-1 py-1 transition-colors hover:bg-accent/45",
          TRACE_GRID,
        )}
      >
        <NameCell
          flat={flat}
          open={open}
          slowest={slowest}
          collapsed={collapsed}
          detailsId={detailsId}
          details={details}
          onToggle={onToggle}
          onCollapseToggle={onCollapseToggle}
          view={view}
        />
        <BarAndCost span={span} range={range} now={now} view={view} />
      </div>
      {details && <SpanDetails span={span} open={open} id={detailsId} view={view} />}
    </li>
  );
};

const TraceRows = ({
  rows,
  range,
  now,
  activeOpenId,
  slowestId,
  collapsed,
  onToggle,
  onCollapseToggle,
  view,
}: {
  rows: FlatTraceSpan[];
  range: TraceRange;
  now?: number;
  activeOpenId?: string;
  slowestId?: string;
  collapsed: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onCollapseToggle: (id: string) => void;
  view: TraceView;
}) => (
  <ol className="m-0 flex list-none flex-col p-0">
    {rows.map((flat) => (
      <TraceRow
        key={flat.span.id}
        flat={flat}
        range={range}
        now={now}
        open={activeOpenId === flat.span.id}
        slowest={slowestId === flat.span.id}
        collapsed={collapsed.has(flat.span.id)}
        onToggle={() => onToggle(flat.span.id)}
        onCollapseToggle={() => onCollapseToggle(flat.span.id)}
        view={view}
      />
    ))}
  </ol>
);
/** 名称列、条形区、费用列三栏共用的网格模板 */
const TRACE_GRID = "grid-cols-[minmax(9rem,34%)_minmax(0,1fr)_3.5rem]";

/** 像素风四芒星：面板标题与代理行的装饰图标，多层小方块叠出像素感 */
const TracePixelStar = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3.5 shrink-0 motion-safe:animate-pulse", className)}
  >
    <path fill="currentColor" d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0zm1 4v1h1V4H6z" />
  </svg>
);
const SpanFacts = ({ span, view }: { span: TraceWaterfallSpan; view: TraceView }) => {
  const { labels } = view;
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[10px]">
      {span.model && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailModel}</dt>
          <dd className="m-0 truncate font-mono text-foreground">{span.model}</dd>
        </>
      )}
      {span.cost !== undefined && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailCost}</dt>
          <dd className="m-0 font-mono text-foreground tabular-nums">
            {view.formatCost(span.cost)}
          </dd>
        </>
      )}
      {(span.tokensIn !== undefined || span.tokensOut !== undefined) && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailTokens}</dt>
          <dd className="m-0 font-mono text-foreground tabular-nums">
            {labels.tokensInOut(span.tokensIn ?? 0, span.tokensOut ?? 0)}
          </dd>
        </>
      )}
      {span.detail && (
        <>
          <dt className="m-0 text-muted-foreground">{labels.detailNote}</dt>
          <dd className="m-0 text-foreground">{span.detail}</dd>
        </>
      )}
    </dl>
  );
};

const SpanIO = ({ span, view }: { span: TraceWaterfallSpan; view: TraceView }) => (
  <div className="overflow-hidden rounded-md bg-zinc-950 text-zinc-100">
    {span.input && (
      <pre className="m-0 overflow-x-auto px-2 py-1.5 font-mono text-[9px] leading-relaxed whitespace-pre-wrap">
        <span className="text-zinc-500">{view.labels.input} · </span>
        {span.input}
      </pre>
    )}
    {span.output && (
      <pre className="m-0 overflow-x-auto border-t border-solid border-white/10 px-2 py-1.5 font-mono text-[9px] leading-relaxed whitespace-pre-wrap">
        <span className="text-zinc-500">{view.labels.output} · </span>
        {span.output}
      </pre>
    )}
  </div>
);

const SpanDetails = ({
  span,
  open,
  id,
  view,
}: {
  span: TraceWaterfallSpan;
  open: boolean;
  id: string;
  view: TraceView;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <div className="mb-1 ml-6 flex flex-col gap-1.5 rounded-lg border border-solid border-border/60 bg-secondary/30 p-2.5 dark:border-white/8 dark:bg-white/[0.025]">
        {span.error && (
          <p className="m-0 rounded-md bg-palette-red/10 px-2 py-1.5 text-[10px] leading-relaxed text-rose-800 dark:bg-palette-red/14 dark:text-rose-200">
            {span.error}
          </p>
        )}
        <SpanFacts span={span} view={view} />
        {(span.input || span.output) && <SpanIO span={span} view={view} />}
      </div>
    </div>
  </div>
);
interface FlatTraceSpan {
  span: TraceWaterfallSpan;
  depth: number;
  /** 含自身的后代数量，用于折叠后的 +N 徽标 */
  descendants: number;
}

/** 深度优先展开；collapsed 中的跨度仍出现，但其子树隐藏 */
const flattenSpans = (
  root: TraceWaterfallSpan,
  collapsed?: ReadonlySet<string>,
): FlatTraceSpan[] => {
  const out: FlatTraceSpan[] = [];
  const count = (span: TraceWaterfallSpan): number =>
    1 + (span.children ?? []).reduce((sum, child) => sum + count(child), 0);
  const walk = (span: TraceWaterfallSpan, depth: number) => {
    out.push({ span, depth, descendants: count(span) - 1 });
    if (collapsed?.has(span.id)) return;
    (span.children ?? []).forEach((child) => walk(child, depth + 1));
  };
  walk(root, 0);
  return out;
};

interface TraceStats {
  cost: number;
  tokensIn: number;
  tokensOut: number;
  llm: number;
  tool: number;
  errors: number;
}

const collectTraceStats = (root: TraceWaterfallSpan): TraceStats => {
  const stats: TraceStats = { cost: 0, tokensIn: 0, tokensOut: 0, llm: 0, tool: 0, errors: 0 };
  flattenSpans(root).forEach(({ span }) => {
    stats.cost += span.cost ?? 0;
    stats.tokensIn += span.tokensIn ?? 0;
    stats.tokensOut += span.tokensOut ?? 0;
    if (span.kind === "llm") stats.llm += 1;
    if (span.kind === "tool") stats.tool += 1;
    if (span.status === "failed") stats.errors += 1;
  });
  return stats;
};

interface TraceRange {
  base: number;
  range: number;
  maxEnd: number;
}

const TICK_STEPS = [
  100, 200, 500, 1_000, 2_000, 5_000, 10_000, 15_000, 20_000, 30_000, 60_000, 120_000, 300_000,
  600_000,
];

/** 选一个让刻度落在 3~6 个之间的「好看」步长 */
const resolveTickStep = (range: number): number => {
  const step = TICK_STEPS.find((candidate) => range / candidate <= 5);
  return step ?? 600_000;
};

interface TraceAxisTick {
  /** 距时间原点的毫秒数 */
  offset: number;
  /** 在时间轴上的百分比位置 */
  percent: number;
}

/**
 * 汇总时间轴范围：把 maxEnd 向上取整到刻度步长的倍数，保证最右一根网格线恰是整刻度，
 * now 线与最长条带最多延伸到该网格线之前。
 */
const resolveTraceRange = (
  root: TraceWaterfallSpan,
  now: number | undefined,
  startedAt: number | undefined,
  minRange: number,
): TraceRange => {
  const base = startedAt ?? root.start;
  const maxEnd = flattenSpans(root).reduce((max, { span }) => {
    const end = span.end ?? now ?? span.start;
    return Math.max(max, end);
  }, base);
  const raw = Math.max(minRange, maxEnd - base, 1);
  const step = resolveTickStep(raw);
  const range = Math.ceil(raw / step) * step;
  return { base, range, maxEnd };
};

/** 时间刻度：始终含 0，最后一根位于 range 处 */
const resolveTraceTicks = (range: TraceRange): TraceAxisTick[] => {
  const step = resolveTickStep(range.range);
  const ticks: TraceAxisTick[] = [];
  for (let offset = 0; offset <= range.range + 0.5; offset += step) {
    ticks.push({ offset, percent: Math.min(100, (offset / range.range) * 100) });
  }
  return ticks;
};

const resolveSpanBar = (span: TraceWaterfallSpan, range: TraceRange, now: number | undefined) => {
  const start = Math.max(0, span.start - range.base);
  const end = Math.max(start, (span.end ?? now ?? span.start) - range.base);
  const left = Math.min(100, (start / range.range) * 100);
  const width = Math.max(0.8, Math.min(100 - left, ((end - start) / range.range) * 100));
  return { left, width };
};

/** now 竖线在时间轴上的百分比位置；now 落在范围外时返回 undefined */
const resolveNowPercent = (range: TraceRange, now: number | undefined) => {
  if (now === undefined) return undefined;
  const percent = ((now - range.base) / range.range) * 100;
  if (percent < 0 || percent > 100) return undefined;
  return percent;
};

const findSlowestId = (root: TraceWaterfallSpan): string | undefined => {
  let slowest: { id: string; duration: number } | undefined;
  flattenSpans(root).forEach(({ span }) => {
    if (span.end === undefined) return;
    const duration = span.end - span.start;
    if (!slowest || duration > slowest.duration) slowest = { id: span.id, duration };
  });
  return slowest?.id;
};

/** 与时钟无关的整体汇总：跨度总数、统计与最慢跨度；随数据引用变化才重算 */
interface TraceSummary {
  totalSpans: number;
  stats: TraceStats;
  slowestId?: string;
}

const summarizeTrace = (root: TraceWaterfallSpan): TraceSummary => ({
  totalSpans: flattenSpans(root).length,
  stats: collectTraceStats(root),
  slowestId: findSlowestId(root),
});

const formatTraceDuration = (ms: number): string => {
  if (ms === 0) return "0s";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${String(Math.round(seconds % 60)).padStart(2, "0")}s`;
};

const formatTraceTokens = (tokens: number): string => {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return `${tokens}`;
};

/** 小于一美分的成本保留三位小数，避免一律显示 $0.00 */
const formatTraceCost = (cost: number): string =>
  `$${cost.toFixed(cost > 0 && cost < 0.01 ? 3 : 2)}`;

/** 跨度是否携带可展开的详情字段 */
const hasTraceDetails = (span: TraceWaterfallSpan): boolean =>
  Boolean(
    span.detail || span.model || span.cost !== undefined || span.input || span.output || span.error,
  );
/** 面板主体渲染所需的状态与动作 */
interface TraceWaterfallState {
  rows: FlatTraceSpan[];
  stats: TraceStats;
  range: TraceRange;
  slowestId?: string;
  activeOpenId?: string;
  collapsed: ReadonlySet<string>;
  effectiveNow?: number;
  duration: number;
  toggle: (id: string) => void;
  toggleCollapsed: (id: string) => void;
}

type TraceWaterfallStateProps = Pick<
  TraceWaterfallBaseProps,
  | "now"
  | "startedAt"
  | "live"
  | "openId"
  | "defaultOpenId"
  | "onOpenChange"
  | "markSlowest"
  | "minRange"
> & { root: TraceWaterfallSpan; summary: TraceSummary };

const useTraceWaterfall = ({
  root,
  summary,
  now,
  startedAt,
  live = false,
  openId,
  defaultOpenId,
  onOpenChange,
  markSlowest = true,
  minRange = 1000,
}: TraceWaterfallStateProps): TraceWaterfallState => {
  const [innerOpen, setInnerOpen] = useState<string | undefined>(defaultOpenId);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const activeOpenId = openId ?? innerOpen;

  const effectiveNow = useTraceClock(root, now, live);

  const rows = useMemo(() => flattenSpans(root, collapsed), [root, collapsed]);
  const range = resolveTraceRange(root, effectiveNow, startedAt, minRange);

  const toggle = (id: string) => {
    const next = activeOpenId === id ? undefined : id;
    if (openId === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const toggleCollapsed = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return {
    rows,
    stats: summary.stats,
    range,
    slowestId: markSlowest ? summary.slowestId : undefined,
    activeOpenId,
    collapsed,
    effectiveNow,
    duration: range.maxEnd - range.base,
    toggle,
    toggleCollapsed,
  };
};

/** live 时钟：挂载时刻为零点，baseNow 取首个非空 now 或当前最晚结束时间；100ms 步进推进 */
const useTraceClock = (root: TraceWaterfallSpan, now: number | undefined, live: boolean) => {
  const [base] = useState(() => ({
    baseNow: now ?? flattenSpans(root).reduce((max, f) => Math.max(max, f.span.end ?? 0), 0),
    clock: Date.now(),
  }));
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!live) return undefined;
    const timer = setInterval(() => setElapsed(Date.now() - base.clock), 100);
    return () => clearInterval(timer);
  }, [live, base]);

  return live ? base.baseNow + elapsed : now;
};
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: TraceWaterfallProps<TSource>) {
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
    live: _live,
    startedAt: _startedAt,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    markSlowest: _markSlowest,
    minRange: _minRange,
    formatCost: _formatCost,
    formatDuration: _formatDuration,
    title: _title,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function TraceWaterfallBody<TSource>({
  props,
  status,
  data,
  summary,
  view,
  live,
}: {
  props: TraceWaterfallProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  data: TraceWaterfallData | undefined;
  summary: ReturnType<typeof summarizeTrace> | undefined;
  view: TraceView;
  live: boolean;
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
      {data && summary && (
        <TraceBody
          root={data}
          summary={summary}
          view={view}
          now={props.now}
          live={live}
          startedAt={props.startedAt}
          openId={props.openId}
          defaultOpenId={props.defaultOpenId}
          onOpenChange={props.onOpenChange}
          markSlowest={props.markSlowest}
          minRange={props.minRange}
        />
      )}
    </DataState>
  );
}

export function TraceWaterfall<TSource = TraceWaterfallData>(props: TraceWaterfallProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const titleId = useId();
  const { labels, formatCost, formatDuration } = props;
  const view = useMemo<TraceView>(
    () => ({
      labels: { ...DEFAULT_TRACE_WATERFALL_LABELS, ...labels },
      formatCost: formatCost ?? formatTraceCost,
      formatDuration: formatDuration ?? formatTraceDuration,
    }),
    [labels, formatCost, formatDuration],
  );
  const summary = useMemo(() => (data ? summarizeTrace(data) : undefined), [data]);
  const live = props.live ?? false;

  return (
    <article
      data-slot="trace-waterfall"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "@container flex w-full flex-col gap-2.5 rounded-2xl border border-solid border-border/75 bg-card p-3 font-sans text-foreground shadow-sm dark:border-white/10",
        props.className,
      )}
      {...nativeSectionProps(props)}
    >
      <TraceHeader
        title={props.title ?? view.labels.title}
        titleId={titleId}
        summary={status === "success" ? summary : undefined}
        live={live}
        view={view}
      />
      <TraceWaterfallBody
        props={props}
        status={status}
        data={data}
        summary={summary}
        view={view}
        live={live}
      />
    </article>
  );
}
