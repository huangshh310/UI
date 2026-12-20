"use client";

/**
 * TraceWaterfall 的内部子部件：标题与统计、时间刻度网格与面板主体。
 * 时间轴列在表头刻度与每一行之间共用同一网格模板，竖向网格线贯穿整个条形区。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type { TraceView } from "./trace-waterfall.model.js";
import { TraceRows } from "./trace-waterfall.rows.js";
import { TRACE_GRID, TracePixelStar } from "./trace-waterfall.shared.js";
import type {
  TraceWaterfallBaseProps,
  TraceWaterfallKind,
  TraceWaterfallSpan,
} from "./trace-waterfall.types.js";
import type { TraceStats, TraceRange, TraceSummary } from "./trace-waterfall.utils.js";
import { formatTraceTokens, resolveTraceTicks } from "./trace-waterfall.utils.js";
import { TRACE_WATERFALL_KIND_META } from "./trace-waterfall.variants.js";
import { useTraceWaterfall } from "./use-trace-waterfall.js";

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
export const TraceHeader = ({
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

export const TraceStatsBar = ({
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
export const TraceAxis = ({ range, view }: { range: TraceRange; view: TraceView }) => (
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
export const TraceBody = ({ view, ...options }: TraceBodyProps) => {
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
