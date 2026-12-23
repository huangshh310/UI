"use client";

/**
 * AgentRunDetailScreen 共享时间轴条形图（Span Waterfall）。
 */
import { AlertTriangle, Bot, Brain, Wrench } from "lucide-react";
import {
  computeRunDetailTicks,
  computeSpanBarGeometry,
  formatRunDetailDuration,
  getRunDetailSpanKindLabel,
} from "./agent-run-detail-screen.a-model.js";
import type {
  AgentRunDetailLabels,
  AgentRunSpan,
  AgentRunSpanKind,
} from "./agent-run-detail-screen.types.js";
import {
  agentRunSpanBarVariants,
  agentRunSpanKindBadgeVariants,
  agentRunSpanRowVariants,
  runDetailScrollAreaClass,
} from "./agent-run-detail-screen.variants.js";

export interface RunDetailWaterfallProps {
  regionLabel: string;
  spans: readonly AgentRunSpan[];
  totalMs: number;
  selectedSpanId: string;
  retriedSpanIds: readonly string[];
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onSelectSpan: (span: AgentRunSpan) => void;
}

const RunDetailSpanKindIcon = ({ kind }: { kind: AgentRunSpanKind }) => {
  if (kind === "thinking")
    return <Brain className="size-3.5 shrink-0 text-info" aria-hidden="true" />;
  if (kind === "tool_call")
    return <Wrench className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  if (kind === "sub_agent")
    return <Bot className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
};

const RunDetailAxisHeader = ({
  ticks,
  labels,
  formatValue,
}: {
  ticks: readonly { pct: number; ms: number }[];
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="sticky top-0 z-10 grid min-w-[480px] grid-cols-[minmax(168px,230px)_minmax(200px,1fr)_68px] items-center gap-3 border-b border-border/60 bg-card px-4 py-2 text-[11px] font-medium text-muted-foreground">
    <span>{labels.timelineHeaderSpan}</span>
    <div className="relative flex items-center justify-between">
      <span className="sr-only">{labels.timelineHeaderTrack}</span>
      {ticks.map((tick) => (
        <span key={tick.pct} className="font-mono text-[10px] font-medium tabular-nums">
          {formatRunDetailDuration(tick.ms, formatValue)}
        </span>
      ))}
    </div>
    <span className="text-right">{labels.timelineHeaderDuration}</span>
  </div>
);

const RunDetailSpanIdentity = ({
  span,
  retried,
  labels,
}: {
  span: AgentRunSpan;
  retried: boolean;
  labels: AgentRunDetailLabels;
}) => {
  const indentPx = Math.min(3, Math.max(0, span.depth ?? 0)) * 14;
  return (
    <span style={{ paddingLeft: `${indentPx}px` }} className="flex min-w-0 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-1.5">
        <RunDetailSpanKindIcon kind={span.kind} />
        <span className="truncate text-xs font-medium text-foreground">{span.name}</span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        <span className={agentRunSpanKindBadgeVariants({ kind: span.kind })}>
          {getRunDetailSpanKindLabel(span.kind, labels)}
        </span>
        {span.actorName && (
          <span className="truncate text-[10.5px] text-muted-foreground">{span.actorName}</span>
        )}
        {retried && (
          <span className="rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
            {labels.retriedSpanTag}
          </span>
        )}
      </span>
    </span>
  );
};

const RunDetailSpanTrack = ({
  span,
  totalMs,
  ticks,
  selected,
  formatValue,
}: {
  span: AgentRunSpan;
  totalMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  formatValue?: (value: number) => string;
}) => {
  const bar = computeSpanBarGeometry(span, totalMs);
  return (
    <span className="relative block h-8 w-full rounded-md bg-secondary/40">
      {ticks.map((tick) => (
        <span
          key={tick.pct}
          aria-hidden="true"
          style={{ left: `${tick.pct}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-border/50"
        />
      ))}
      <span
        data-slot="agent-run-detail-span-bar"
        style={{ left: `${bar.leftPct}%`, width: `${bar.widthPct}%` }}
        className={agentRunSpanBarVariants({ kind: span.kind, selected })}
      >
        <span className="truncate font-mono text-[10px] font-medium tabular-nums">
          {formatRunDetailDuration(span.durationMs, formatValue)}
        </span>
      </span>
    </span>
  );
};

const RunDetailSpanRow = ({
  span,
  totalMs,
  ticks,
  selected,
  retried,
  labels,
  formatValue,
  onSelect,
}: {
  span: AgentRunSpan;
  totalMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  retried: boolean;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="agent-run-detail-span-row"
    data-span-id={span.id}
    data-span-kind={span.kind}
    aria-pressed={selected}
    onClick={onSelect}
    className={agentRunSpanRowVariants({ selected })}
  >
    <RunDetailSpanIdentity span={span} retried={retried} labels={labels} />
    <RunDetailSpanTrack
      span={span}
      totalMs={totalMs}
      ticks={ticks}
      selected={selected}
      formatValue={formatValue}
    />
    <span className="text-right font-mono text-xs font-medium text-foreground tabular-nums">
      {formatRunDetailDuration(span.durationMs, formatValue)}
    </span>
  </button>
);

export const RunDetailWaterfallPane = (props: RunDetailWaterfallProps) => {
  const ticks = computeRunDetailTicks(props.totalMs);
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agent-run-detail-waterfall"
      className={runDetailScrollAreaClass}
    >
      <RunDetailAxisHeader ticks={ticks} labels={props.labels} formatValue={props.formatValue} />
      {props.spans.length === 0 ? (
        <div className="flex min-h-[220px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.emptySpansHint}
        </div>
      ) : (
        <div className="flex min-w-[480px] flex-col bg-card">
          {props.spans.map((span) => (
            <RunDetailSpanRow
              key={span.id}
              span={span}
              totalMs={props.totalMs}
              ticks={ticks}
              selected={span.id === props.selectedSpanId}
              retried={props.retriedSpanIds.includes(span.id)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectSpan(span)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
