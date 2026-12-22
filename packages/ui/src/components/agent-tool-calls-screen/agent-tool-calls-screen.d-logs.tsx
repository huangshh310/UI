"use client";

/**
 * AgentToolCallsScreen 下方按时间排列的工具调用日志表与可展开 Input/Output 详情面板。
 */
import { ChevronDown, ChevronRight, Terminal } from "lucide-react";
import {
  formatToolNumber,
  formatToolPayload,
  getToolCallStatusLabel,
} from "./agent-tool-calls-screen.a-model.js";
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
}

const ToolCallLogDetail = ({
  call,
  labels,
}: {
  call: AgentToolCallLog;
  labels: AgentToolCallsLabels;
}) => (
  <div
    data-slot="agent-tool-call-detail"
    className="flex flex-col gap-2.5 border-t border-border bg-background px-4 py-3"
  >
    <div className="grid grid-cols-1 gap-3 @[720px]:grid-cols-2">
      <div className="min-w-0">
        <span className="block text-[11px] font-semibold text-muted-foreground">
          {labels.inputHeading}
        </span>
        <pre className="m-0 mt-1 overflow-x-auto rounded-lg border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground">
          {formatToolPayload(call.input)}
        </pre>
      </div>
      <div className="min-w-0">
        <span className="block text-[11px] font-semibold text-muted-foreground">
          {labels.outputHeading}
        </span>
        <pre className="m-0 mt-1 overflow-x-auto rounded-lg border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground">
          {formatToolPayload(call.output)}
        </pre>
      </div>
    </div>
    {call.errorDetail && (
      <div className="rounded-lg border border-destructive bg-destructive/12 px-3 py-2 text-xs text-destructive">
        <span className="font-semibold">{labels.errorDetailHeading}：</span>
        <span>{call.errorDetail}</span>
      </div>
    )}
  </div>
);

const ToolCallLogRow = ({
  call,
  expanded,
  labels,
  formatValue,
  onSelectCall,
}: {
  call: AgentToolCallLog;
  expanded: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onSelectCall: (call: AgentToolCallLog) => void;
}) => (
  <li className="border-b border-border last:border-b-0">
    <button
      type="button"
      aria-expanded={expanded}
      data-slot="agent-tool-call-row"
      data-call-id={call.id}
      data-status={call.status}
      onClick={() => onSelectCall(call)}
      className="box-border grid w-full cursor-pointer appearance-none grid-cols-[20px_76px_minmax(120px,1fr)_minmax(140px,1.4fr)_84px_76px] items-center gap-2 border-0 bg-card px-4 py-2.5 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="inline-flex items-center text-muted-foreground">
        {expanded ? (
          <ChevronDown className="size-3.5" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5" aria-hidden="true" />
        )}
      </span>
      <span className="font-mono text-[11px] text-muted-foreground">{call.timestamp}</span>
      <span className="truncate font-medium text-foreground">{call.toolName}</span>
      <span className="truncate font-mono text-[11px] text-muted-foreground">{call.method}</span>
      <span className="font-mono text-[11px] text-foreground tabular-nums">
        {labels.durationLabel(formatToolNumber(call.durationMs, formatValue))}
      </span>
      <span className="justify-self-end">
        <span className={agentToolCallStatusBadgeVariants({ status: call.status })}>
          {getToolCallStatusLabel(call.status, labels)}
        </span>
      </span>
    </button>
    {expanded && <ToolCallLogDetail call={call} labels={labels} />}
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
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
      <div className="flex items-center gap-2">
        <h2 className="m-0 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Terminal className="size-3.5 text-info" aria-hidden="true" />
          {labels.logsHeading}
        </h2>
        {filteredToolName && (
          <button type="button" onClick={onClearFilter} className={toolToggleButtonClass}>
            {filteredToolName} · {labels.clearFilterAction}
          </button>
        )}
      </div>
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.callsSummary(formatToolNumber(callsCount, formatValue))}
      </span>
    </div>
    <div className="grid shrink-0 grid-cols-[20px_76px_minmax(120px,1fr)_minmax(140px,1.4fr)_84px_76px] items-center gap-2 border-b border-border bg-background px-4 py-1.5 text-[11px] font-medium text-muted-foreground">
      <span aria-hidden="true" />
      <span>{labels.columnTime}</span>
      <span>{labels.columnTool}</span>
      <span>{labels.columnMethod}</span>
      <span>{labels.columnDuration}</span>
      <span className="justify-self-end">{labels.columnStatus}</span>
    </div>
  </>
);

export const ToolCallsLogPane = ({
  regionLabel,
  calls,
  selectedCallId,
  filteredToolName,
  labels,
  formatValue,
  onClearFilter,
  onSelectCall,
}: ToolCallsLogPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-tool-calls-logs"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <ToolCallsLogHeader
      callsCount={calls.length}
      filteredToolName={filteredToolName}
      labels={labels}
      formatValue={formatValue}
      onClearFilter={onClearFilter}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={toolCallsScrollAreaClass}
    >
      {calls.length === 0 ? (
        <p className="m-0 p-4 text-xs text-muted-foreground">{labels.logsEmptyHint}</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {calls.map((call) => (
            <ToolCallLogRow
              key={call.id}
              call={call}
              expanded={call.id === selectedCallId}
              labels={labels}
              formatValue={formatValue}
              onSelectCall={onSelectCall}
            />
          ))}
        </ol>
      )}
    </div>
  </section>
);
