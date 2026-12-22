"use client";

/**
 * AgentOrchestrationScreen 底部按时间顺序排列的调用轨迹清单。
 */
import { Activity, Clock } from "lucide-react";
import {
  formatOrchestrationNumber,
  getOrchestrationStatusLabel,
} from "./agent-orchestration-screen.a-model.js";
import type {
  AgentOrchestrationLabels,
  AgentOrchestrationTrace,
} from "./agent-orchestration-screen.types.js";
import {
  agentOrchestrationStatusBadgeVariants,
  agentOrchestrationTraceItemVariants,
  orchestrationScrollAreaClass,
} from "./agent-orchestration-screen.variants.js";

export interface OrchestrationTracesPaneProps {
  regionLabel: string;
  traces: readonly AgentOrchestrationTrace[];
  selectedTraceId: string;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}

const OrchestrationTraceRow = ({
  trace,
  selected,
  labels,
  formatValue,
  onSelectTrace,
}: {
  trace: AgentOrchestrationTrace;
  selected: boolean;
  labels: AgentOrchestrationLabels;
  formatValue?: (value: number) => string;
  onSelectTrace: (trace: AgentOrchestrationTrace) => void;
}) => (
  <li>
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agent-orchestration-trace-item"
      data-trace-id={trace.id}
      data-status={trace.status}
      onClick={() => onSelectTrace(trace)}
      className={agentOrchestrationTraceItemVariants({ selected, status: trace.status })}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {trace.timestamp}
        </span>
        <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground">
          {trace.agentName}
        </span>
        <span className="truncate font-medium text-foreground">{trace.action}</span>
        {trace.summary && (
          <span className="hidden truncate text-[11px] text-muted-foreground @[720px]:inline">
            {trace.summary}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
          <Clock className="size-3" aria-hidden="true" />
          {labels.durationLabel(formatOrchestrationNumber(trace.durationMs, formatValue))}
        </span>
        <span className={agentOrchestrationStatusBadgeVariants({ status: trace.status })}>
          {getOrchestrationStatusLabel(trace.status, labels)}
        </span>
      </div>
    </button>
  </li>
);

export const OrchestrationTracesPane = ({
  regionLabel,
  traces,
  selectedTraceId,
  labels,
  formatValue,
  onSelectTrace,
}: OrchestrationTracesPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-orchestration-traces"
    className="flex h-[184px] shrink-0 flex-col border-t border-border bg-card"
  >
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-2">
      <h2 className="m-0 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <Activity className="size-3.5 text-info" aria-hidden="true" />
        {labels.tracesHeading}
      </h2>
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.tracesSummary(formatOrchestrationNumber(traces.length, formatValue))}
      </span>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={orchestrationScrollAreaClass}
    >
      {traces.length === 0 ? (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.tracesEmptyHint}</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-1.5 p-2.5">
          {traces.map((trace) => (
            <OrchestrationTraceRow
              key={trace.id}
              trace={trace}
              selected={trace.id === selectedTraceId}
              labels={labels}
              formatValue={formatValue}
              onSelectTrace={onSelectTrace}
            />
          ))}
        </ol>
      )}
    </div>
  </section>
);
