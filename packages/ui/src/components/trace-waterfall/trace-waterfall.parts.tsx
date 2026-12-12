"use client";

/**
 * TraceWaterfall 的内部子部件：标题与统计、时间刻度网格。
 * 时间轴列在表头刻度与每一行之间共用同一网格模板，竖向网格线贯穿整个条形区。
 */
import { cn } from "@matt-ui/utils";
import { TraceRows } from "./trace-waterfall.rows.js";
import { TRACE_GRID, TracePixelStar } from "./trace-waterfall.shared.js";
import type { FlatTraceSpan, TraceStats, TraceRange } from "./trace-waterfall.utils.js";
import {
  formatTraceDuration,
  formatTraceTokens,
  resolveTraceTicks,
} from "./trace-waterfall.utils.js";
import { TRACE_WATERFALL_KIND_META } from "./trace-waterfall.variants.js";

export const TraceHeader = ({
  title,
  count,
  cost,
  live,
  formatCost,
}: {
  title: string;
  count: number;
  cost: number;
  live: boolean;
  formatCost: (cost: number) => string;
}) => (
  <header className="flex flex-wrap items-center justify-between gap-2 px-0.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <TracePixelStar className="text-info" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {count} 跨度
      </span>
      <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-foreground tabular-nums">
        {formatCost(cost)}
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {Object.entries(TRACE_WATERFALL_KIND_META).map(([kind, meta]) => (
        <span
          key={kind}
          className="inline-flex items-center gap-1 text-[9px] text-muted-foreground"
        >
          <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
          {meta.label}
        </span>
      ))}
      {live && (
        <span className="inline-flex items-center gap-1 rounded-full bg-info/10 px-2 py-0.5 text-[10px] font-medium text-info">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-info motion-safe:animate-pulse"
          />
          实时
        </span>
      )}
    </div>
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
  formatCost,
}: {
  stats: TraceStats;
  duration: number;
  formatCost: (cost: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-3 gap-1.5 @xl:grid-cols-6">
    <Stat label="耗时" value={formatTraceDuration(duration)} />
    <Stat label="成本" value={formatCost(stats.cost)} />
    <Stat label="Token" value={`${formatTraceTokens(stats.tokensIn + stats.tokensOut)}`} />
    <Stat label="LLM 调用" value={`${stats.llm}`} />
    <Stat label="工具调用" value={`${stats.tool}`} />
    <Stat label="错误" value={`${stats.errors}`} />
  </dl>
);

/** 时间刻度标签行：与下方行共用三栏网格，刻度文本对齐竖向网格线 */
export const TraceAxis = ({ range }: { range: TraceRange }) => (
  <div
    aria-hidden="true"
    className={cn("grid items-end gap-2 px-1 text-[9px] text-muted-foreground", TRACE_GRID)}
  >
    <span className="font-medium tracking-wide uppercase">跨度</span>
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
          {formatTraceDuration(tick.offset)}
        </span>
      ))}
    </span>
    <span className="text-right font-medium tracking-wide uppercase">费用</span>
  </div>
);

/** 面板主体：统计、刻度轴与行列表按三段纵向排布 */
interface TracePanelState {
  rows: FlatTraceSpan[];
  totalSpans: number;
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

export const TracePanel = ({
  state,
  live,
  formatCost,
  title,
}: {
  state: TracePanelState;
  live: boolean;
  formatCost: (cost: number) => string;
  title: string;
}) => (
  <>
    <TraceHeader
      title={title}
      count={state.totalSpans}
      cost={state.stats.cost}
      live={live}
      formatCost={formatCost}
    />
    <TraceStatsBar stats={state.stats} duration={state.duration} formatCost={formatCost} />
    <TraceAxis range={state.range} />
    <TraceRows
      rows={state.rows}
      range={state.range}
      now={state.effectiveNow}
      activeOpenId={state.activeOpenId}
      slowestId={state.slowestId}
      collapsed={state.collapsed}
      onToggle={state.toggle}
      onCollapseToggle={state.toggleCollapsed}
      formatCost={formatCost}
    />
  </>
);
