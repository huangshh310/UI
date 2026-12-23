"use client";

/**
 * AgentToolCallsScreen 下方纯白通透工具调用表格与右侧纯白细线调用详情停靠区。
 */
import { cn } from "@matt-ui/utils";
import { ChevronRight, Terminal } from "lucide-react";
import { formatToolNumber, getToolCallStatusLabel } from "./agent-tool-calls-screen.a-model.js";
import { ToolCallDetailDock } from "./agent-tool-calls-screen.e-detail.js";
import type { AgentToolCallLog, AgentToolCallsLabels } from "./agent-tool-calls-screen.types.js";
import {
  agentToolCallStatusBadgeVariants,
  toolCallsScrollAreaClass,
  toolToggleButtonClass,
} from "./agent-tool-calls-screen.variants.js";

export interface ToolCallsLogPaneProps {
  regionLabel: string;
  calls: readonly AgentToolCallLog[];
  selectedCallId: string;
  filteredToolName?: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClearFilter: () => void;
  onSelectCall: (call: AgentToolCallLog) => void;
  onCloseDetail: () => void;
  onRetryTool?: (toolId: string) => void;
}

const ToolCallRowCells = ({
  call,
  selected,
  labels,
  formatValue,
}: {
  call: AgentToolCallLog;
  selected: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <span className="inline-flex items-center text-muted-foreground">
      <ChevronRight className={cn("size-3.5", selected && "text-signal")} aria-hidden="true" />
    </span>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {call.timestamp}
    </span>
    <span className="min-w-0">
      <span className="inline-flex max-w-full items-center truncate rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
        {call.toolName}
      </span>
    </span>
    <span className="truncate font-mono text-[11px] text-muted-foreground">{call.method}</span>
    <span className="inline-flex w-fit items-center rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
      {labels.durationLabel(formatToolNumber(call.durationMs, formatValue))}
    </span>
    <span className="justify-self-end">
      <span className={agentToolCallStatusBadgeVariants({ status: call.status })}>
        {getToolCallStatusLabel(call.status, labels)}
      </span>
    </span>
  </>
);

const ToolCallLogRow = ({
  call,
  selected,
  labels,
  formatValue,
  onSelectCall,
}: {
  call: AgentToolCallLog;
  selected: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onSelectCall: (call: AgentToolCallLog) => void;
}) => (
  <li className="border-b border-border/50 last:border-b-0">
    <button
      type="button"
      aria-expanded={selected}
      data-slot="agent-tool-call-row"
      data-call-id={call.id}
      data-status={call.status}
      data-selected={selected ? "true" : "false"}
      onClick={() => onSelectCall(call)}
      className={cn(
        "relative box-border grid w-full cursor-pointer appearance-none grid-cols-[18px_72px_minmax(116px,1fr)_minmax(128px,1.3fr)_82px_72px] items-center gap-2 border-0 px-4 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        selected ? "bg-signal/[0.04]" : "bg-card hover:bg-secondary/35",
      )}
    >
      {selected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-signal"
        />
      )}
      <ToolCallRowCells call={call} selected={selected} labels={labels} formatValue={formatValue} />
    </button>
  </li>
);

const ToolCallsLogHeader = ({
  callsCount,
  filteredToolName,
  labels,
  formatValue,
  onClearFilter,
}: {
  callsCount: number;
  filteredToolName?: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClearFilter: () => void;
}) => (
  <>
    <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex items-center gap-2">
        <h2 className="m-0 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {labels.logsHeading}
        </h2>
        {filteredToolName && (
          <button type="button" onClick={onClearFilter} className={toolToggleButtonClass}>
            {filteredToolName} · {labels.clearFilterAction}
          </button>
        )}
      </div>
      <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.callsSummary(formatToolNumber(callsCount, formatValue))}
      </span>
    </div>
    <div className="grid shrink-0 grid-cols-[18px_72px_minmax(116px,1fr)_minmax(128px,1.3fr)_82px_72px] items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5 text-[11px] font-medium text-muted-foreground">
      <span aria-hidden="true" />
      <span>{labels.columnTime}</span>
      <span>{labels.columnTool}</span>
      <span>{labels.columnMethod}</span>
      <span>{labels.columnDuration}</span>
      <span className="justify-self-end">{labels.columnStatus}</span>
    </div>
  </>
);

const ToolCallsLogTable = (props: ToolCallsLogPaneProps) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
    <ToolCallsLogHeader
      callsCount={props.calls.length}
      filteredToolName={props.filteredToolName}
      labels={props.labels}
      formatValue={props.formatValue}
      onClearFilter={props.onClearFilter}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={toolCallsScrollAreaClass}
    >
      {props.calls.length === 0 ? (
        <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.logsEmptyHint}
        </p>
      ) : (
        <ol className="m-0 list-none p-0">
          {props.calls.map((call) => (
            <ToolCallLogRow
              key={call.id}
              call={call}
              selected={call.id === props.selectedCallId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectCall={props.onSelectCall}
            />
          ))}
        </ol>
      )}
    </div>
  </div>
);

export const ToolCallsLogPane = (props: ToolCallsLogPaneProps) => {
  const selectedCall = props.calls.find((call) => call.id === props.selectedCallId) ?? null;

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-tool-calls-logs"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-card @[820px]:flex-row"
    >
      <ToolCallsLogTable {...props} />
      {selectedCall && (
        <ToolCallDetailDock
          call={selectedCall}
          labels={props.labels}
          formatValue={props.formatValue}
          onClose={props.onCloseDetail}
          onRetryTool={props.onRetryTool}
        />
      )}
    </section>
  );
};
