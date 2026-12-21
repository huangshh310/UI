"use client";

import type { CSSProperties } from "react";
import { formatExactTokens, type ComputedRunSpan } from "./run-trace.model.js";
import type {
  RunTraceCategory,
  RunTraceLabels,
  RunTraceSpan,
  RunTraceSpanStatus,
  RunTraceView,
} from "./run-trace.types.js";
import {
  rtrApprovalCard,
  rtrApproveBtn,
  rtrDenyBtn,
  rtrScrollRegion,
  rtrTrackRow,
} from "./run-trace.variants.js";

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
export function RunTraceTracks(props: RunTraceTracksProps) {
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
export function RunTraceApprovalCard({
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
