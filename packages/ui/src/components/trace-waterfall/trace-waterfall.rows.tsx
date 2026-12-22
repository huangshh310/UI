"use client";

/**
 * TraceWaterfall 的跨度行部件：图标树 + 甘特条 + 费用列。
 * 竖向网格线贯穿行的全部高度，运行中条带尾端带高光。
 */
import { cn } from "@matt-ui/utils";
import { RowBar } from "./trace-waterfall.bars.js";
import { ChevronDown, ChevronRight, Sparkles, Wrench } from "lucide-react";
import { useId } from "react";
import type { TraceView } from "./trace-waterfall.model.js";
import { TRACE_GRID, TracePixelStar } from "./trace-waterfall.shared.js";
import { SpanDetails } from "./trace-waterfall.span.js";
import type { TraceWaterfallSpan } from "./trace-waterfall.types.js";
import {
  TRACE_WATERFALL_FOCUS_RING,
  TRACE_WATERFALL_KIND_META,
} from "./trace-waterfall.variants.js";
import type { FlatTraceSpan, TraceRange } from "./trace-waterfall.utils.js";
import { hasTraceDetails } from "./trace-waterfall.utils.js";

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

export const TraceRow = ({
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

export const TraceRows = ({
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
