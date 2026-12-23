"use client";

/**
 * AgentThreadScreen 并行工具调用折叠摘要条与单次调用详情展开视图。
 */
import { ChevronDown, ChevronRight, Layers, Wrench } from "lucide-react";
import { useState } from "react";
import {
  formatThreadNumber,
  getThreadToolStatusLabel,
  resolveBatchStatus,
} from "./agent-thread-screen.a-model.js";
import type {
  AgentThreadLabels,
  AgentThreadToolBatchEntry,
  AgentThreadToolCall,
} from "./agent-thread-screen.types.js";
import {
  agentThreadStatusBadgeVariants,
  threadHairlineBlockClass,
} from "./agent-thread-screen.variants.js";

const ThreadToolCallDetailBox = ({
  call,
  labels,
}: {
  call: AgentThreadToolCall;
  labels: AgentThreadLabels;
}) => (
  <div
    data-slot="agent-thread-tool-call-detail"
    className="grid grid-cols-1 gap-2 border-t border-border/50 px-3 py-2 text-[11px] @[640px]:grid-cols-2"
  >
    <div>
      <span className="block font-medium text-muted-foreground">{labels.toolInputLabel}</span>
      <pre className="m-0 mt-1 overflow-x-auto rounded-lg bg-secondary/45 p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground">
        {call.inputSummary}
      </pre>
    </div>
    <div>
      <span className="block font-medium text-muted-foreground">{labels.toolOutputLabel}</span>
      <pre className="m-0 mt-1 overflow-x-auto rounded-lg bg-secondary/45 p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground">
        {call.outputSummary}
      </pre>
    </div>
  </div>
);

const ThreadToolCallItem = ({
  call,
  expanded,
  labels,
  formatValue,
  onToggle,
}: {
  call: AgentThreadToolCall;
  expanded: boolean;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => (
  <li className="rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
    <button
      type="button"
      aria-expanded={expanded}
      data-slot="agent-thread-tool-call"
      data-call-id={call.id}
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="flex min-w-0 items-center gap-1.5">
        {expanded ? (
          <ChevronDown className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <Wrench className="size-3 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-mono font-medium text-foreground">{call.toolName}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {labels.durationLabel(formatThreadNumber(call.durationMs, formatValue))}
        </span>
        <span className={agentThreadStatusBadgeVariants({ status: call.status })}>
          {getThreadToolStatusLabel(call.status, labels)}
        </span>
      </span>
    </button>
    {expanded && <ThreadToolCallDetailBox call={call} labels={labels} />}
  </li>
);

const ThreadToolBatchToggle = ({
  entry,
  expanded,
  batchStatus,
  labels,
  formatValue,
  onToggle,
}: {
  entry: AgentThreadToolBatchEntry;
  expanded: boolean;
  batchStatus: AgentThreadToolCall["status"];
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => {
  const toolPreview = entry.calls.map((call) => call.toolName).join(" · ");
  return (
    <button
      type="button"
      aria-expanded={expanded}
      data-slot="agent-thread-tool-batch-toggle"
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-xl border-0 bg-transparent px-3.5 py-2.5 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="flex min-w-0 items-center gap-2">
        {expanded ? (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <Layers className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="shrink-0 font-semibold text-foreground">
          {labels.toolBatchSummary(formatThreadNumber(entry.calls.length, formatValue))}
        </span>
        <span className="truncate text-[11.5px] text-muted-foreground">
          {entry.summary || toolPreview}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.durationLabel(formatThreadNumber(entry.totalDurationMs, formatValue))}
        </span>
        <span className={agentThreadStatusBadgeVariants({ status: batchStatus })}>
          {getThreadToolStatusLabel(batchStatus, labels)}
        </span>
      </span>
    </button>
  );
};

export const ThreadToolBatchBar = ({
  entry,
  labels,
  formatValue,
}: {
  entry: AgentThreadToolBatchEntry;
  labels: AgentThreadLabels;
  formatValue?: (value: number) => string;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [expandedCallId, setExpandedCallId] = useState<string>("");
  const batchStatus = resolveBatchStatus(entry.calls);
  return (
    <div
      data-slot="agent-thread-tool-batch"
      data-expanded={expanded ? "true" : "false"}
      className={threadHairlineBlockClass}
    >
      <ThreadToolBatchToggle
        entry={entry}
        expanded={expanded}
        batchStatus={batchStatus}
        labels={labels}
        formatValue={formatValue}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      {expanded && (
        <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-border/50 p-2.5">
          {entry.calls.map((call) => (
            <ThreadToolCallItem
              key={call.id}
              call={call}
              expanded={expandedCallId === call.id}
              labels={labels}
              formatValue={formatValue}
              onToggle={() => setExpandedCallId((prev) => (prev === call.id ? "" : call.id))}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
