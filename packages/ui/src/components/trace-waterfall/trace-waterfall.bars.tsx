"use client";

/**
 * TraceWaterfall 的甘特条部件：竖向网格线、now 线与跨度条带。
 */
import { cn } from "@matt-ui/utils";
import type { TraceView } from "./trace-waterfall.model.js";
import type { TraceWaterfallSpan } from "./trace-waterfall.types.js";
import {
  TRACE_WATERFALL_FAILED_BAR,
  TRACE_WATERFALL_KIND_META,
} from "./trace-waterfall.variants.js";
import type { TraceRange } from "./trace-waterfall.utils.js";
import { resolveNowPercent, resolveSpanBar, resolveTraceTicks } from "./trace-waterfall.utils.js";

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

export const RowBar = ({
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
