"use client";

/**
 * AgentOrchestrationScreen 底部运行追踪停靠抽屉（Trace / Tokens / Events + 瀑布耗时条）。
 */
import { Activity } from "lucide-react";
import { useState } from "react";
import {
  formatOrchestrationNumber,
  formatOrchestrationUsd,
  getOrchestrationStatusLabel,
} from "./agent-orchestration-screen.a-model.js";
import type {
  AgentOrchestrationLabels,
  AgentOrchestrationTrace,
} from "./agent-orchestration-screen.types.js";
import {
  agentOrchestrationStatusBadgeVariants,
  agentOrchestrationTraceItemVariants,
  orchestrationDrawerTabVariants,
  orchestrationScrollAreaClass,
  orchestrationTraceBarVariants,
} from "./agent-orchestration-screen.variants.js";

type DrawerViewMode = "trace" | "tokens" | "events";

const DRAWER_VIEW_TABS: readonly { id: DrawerViewMode; label: string }[] = [
  { id: "trace", label: "Trace" },
  { id: "tokens", label: "Tokens" },
  { id: "events", label: "Events" },
];

export interface OrchestrationTracesPaneProps {
  regionLabel: string;
  traces: readonly AgentOrchestrationTrace[];
  selectedTraceId: string;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}

const computeWaterfallBar = (
  index: number,
  total: number,
  durationMs: number,
  maxDurationMs: number,
): { offsetPct: number; widthPct: number } => {
  const safeMax = Math.max(1, maxDurationMs);
  const rawWidth = Math.round((durationMs / safeMax) * 70);
  const widthPct = Math.min(72, Math.max(10, rawWidth));
  const maxOffset = Math.max(0, 100 - widthPct);
  const stepRatio = total <= 1 ? 0 : index / (total - 1);
  return { offsetPct: Math.round(stepRatio * maxOffset * 0.45), widthPct };
};

interface TraceRowMetaProps {
  trace: AgentOrchestrationTrace;
  viewMode: DrawerViewMode;
  index: number;
  total: number;
  maxDurationMs: number;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
}

const OrchestrationTokensMeta = (
  p: Pick<TraceRowMetaProps, "trace" | "labels" | "formatValue">,
) => (
  <div className="flex shrink-0 items-center gap-2.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
    <span>
      {p.trace.tokensUsed !== undefined
        ? `${formatOrchestrationNumber(p.trace.tokensUsed, p.formatValue)} tok`
        : "—"}
    </span>
    <span className="w-14 text-right">
      {p.trace.costUsd !== undefined ? formatOrchestrationUsd(p.trace.costUsd) : "—"}
    </span>
    <span className={agentOrchestrationStatusBadgeVariants({ status: p.trace.status })}>
      {getOrchestrationStatusLabel(p.trace.status, p.labels)}
    </span>
  </div>
);

const OrchestrationTraceRowMeta = (p: TraceRowMetaProps) => {
  if (p.viewMode === "tokens") {
    return (
      <OrchestrationTokensMeta trace={p.trace} labels={p.labels} formatValue={p.formatValue} />
    );
  }
  const bar = computeWaterfallBar(p.index, p.total, p.trace.durationMs, p.maxDurationMs);
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      {p.viewMode === "trace" && (
        <span
          aria-hidden="true"
          className="relative hidden h-1.5 w-20 overflow-hidden rounded-full bg-secondary/80 @[560px]:block @[820px]:w-28"
        >
          <span
            style={{ left: `${bar.offsetPct}%`, width: `${bar.widthPct}%` }}
            className={`absolute top-0 bottom-0 ${orchestrationTraceBarVariants({ status: p.trace.status })}`}
          />
        </span>
      )}
      <span className="w-14 shrink-0 text-right font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {p.labels.durationLabel(formatOrchestrationNumber(p.trace.durationMs, p.formatValue))}
      </span>
      <span className={agentOrchestrationStatusBadgeVariants({ status: p.trace.status })}>
        {getOrchestrationStatusLabel(p.trace.status, p.labels)}
      </span>
    </div>
  );
};

interface TraceRowProps extends TraceRowMetaProps {
  selected: boolean;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}

const OrchestrationTraceRow = (p: TraceRowProps) => (
  <li>
    <button
      type="button"
      aria-pressed={p.selected}
      data-slot="agent-orchestration-trace-item"
      data-trace-id={p.trace.id}
      data-status={p.trace.status}
      onClick={() => p.onSelectTrace(p.trace)}
      className={agentOrchestrationTraceItemVariants({
        selected: p.selected,
        status: p.trace.status,
      })}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="w-14 shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {p.trace.timestamp}
        </span>
        <span className="shrink-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
          {p.trace.agentName}
        </span>
        <span className="truncate font-mono text-[11.5px] font-medium text-foreground">
          {p.trace.action}
        </span>
        {p.trace.summary && (
          <span className="hidden truncate text-[11px] text-muted-foreground @[760px]:inline">
            {p.trace.summary}
          </span>
        )}
      </div>
      <OrchestrationTraceRowMeta {...p} />
    </button>
  </li>
);

const OrchestrationTracesHeader = (p: {
  tracesCount: number;
  viewMode: DrawerViewMode;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onChangeView: (next: DrawerViewMode) => void;
}) => (
  <div className="flex min-h-9 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex items-center gap-3">
      <h2 className="m-0 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {p.labels.tracesHeading}
      </h2>
      <div className="flex items-center gap-0.5">
        {DRAWER_VIEW_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={p.viewMode === tab.id}
            onClick={() => p.onChangeView(tab.id)}
            className={orchestrationDrawerTabVariants({ active: p.viewMode === tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
    <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
      {p.labels.tracesSummary(formatOrchestrationNumber(p.tracesCount, p.formatValue))}
    </span>
  </div>
);

export const OrchestrationTracesPane = (p: OrchestrationTracesPaneProps) => {
  const [viewMode, setViewMode] = useState<DrawerViewMode>("trace");
  const maxDurationMs = p.traces.reduce((acc, item) => Math.max(acc, item.durationMs), 1);

  return (
    <section
      aria-label={p.regionLabel}
      data-slot="agent-orchestration-traces"
      className="flex h-[188px] shrink-0 flex-col border-t border-border/60 bg-card"
    >
      <OrchestrationTracesHeader
        tracesCount={p.traces.length}
        viewMode={viewMode}
        labels={p.labels}
        formatValue={p.formatValue}
        onChangeView={setViewMode}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={orchestrationScrollAreaClass}
      >
        {p.traces.length === 0 ? (
          <p className="m-0 p-4 text-xs text-muted-foreground">{p.labels.tracesEmptyHint}</p>
        ) : (
          <ol className="m-0 flex list-none flex-col p-0">
            {p.traces.map((trace, index) => (
              <OrchestrationTraceRow
                key={trace.id}
                trace={trace}
                selected={trace.id === p.selectedTraceId}
                viewMode={viewMode}
                index={index}
                total={p.traces.length}
                maxDurationMs={maxDurationMs}
                labels={p.labels}
                formatValue={p.formatValue}
                onSelectTrace={p.onSelectTrace}
              />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};
