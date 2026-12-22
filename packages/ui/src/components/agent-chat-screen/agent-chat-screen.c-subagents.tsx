"use client";

import { Cpu } from "lucide-react";
import { clampAgentProgress, formatAgentNumber } from "./agent-chat-screen.a-model.js";
import type { AgentChatScreenLabels, AgentWorkerItem } from "./agent-chat-screen.types.js";
import {
  agentChatStatusBadgeVariants,
  agentChatStatusDotVariants,
  agentChatWorkerCardVariants,
} from "./agent-chat-screen.variants.js";

const AgentWorkerCardMeta = ({ summary, updatedAt }: { summary?: string; updatedAt?: string }) => {
  if (!summary && !updatedAt) return null;
  return (
    <div className="flex w-full items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="truncate">{summary ?? ""}</span>
      {updatedAt && <span className="shrink-0">{updatedAt}</span>}
    </div>
  );
};

const AgentWorkerProgressBar = ({
  progress,
  formatValue,
}: {
  progress: number;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex w-full items-center gap-2">
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal)"
        style={{ width: `${progress}%` }}
      />
    </div>
    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
      {formatAgentNumber(progress, formatValue)}%
    </span>
  </div>
);

const AgentWorkerCard = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  agent: AgentWorkerItem;
  selected: boolean;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: (agent: AgentWorkerItem) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-chat-worker-card"
    onClick={() => onSelect(agent)}
    className={agentChatWorkerCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold text-foreground">{agent.name}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">{agent.role}</p>
      </div>
      <span className={agentChatStatusBadgeVariants({ status: agent.status })}>
        <span aria-hidden="true" className={agentChatStatusDotVariants({ status: agent.status })} />
        <span>{labels.statusLabels[agent.status]}</span>
      </span>
    </div>
    <p className="m-0 text-xs leading-snug text-foreground">{agent.currentStep}</p>
    <AgentWorkerProgressBar
      progress={clampAgentProgress(agent.progress)}
      formatValue={formatValue}
    />
    <AgentWorkerCardMeta summary={agent.summary} updatedAt={agent.updatedAt} />
  </button>
);

export interface AgentSubagentsPanelProps {
  subagents: readonly AgentWorkerItem[];
  selectedAgentId: string;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentWorkerItem) => void;
}

export const AgentSubagentsPanel = ({
  subagents,
  selectedAgentId,
  labels,
  formatValue,
  onSelectAgent,
}: AgentSubagentsPanelProps) => {
  const runningCount = subagents.filter((item) => item.status === "running").length;

  return (
    <section
      data-slot="agent-chat-subagents"
      className="flex flex-col gap-2.5 border-b border-border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Cpu className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-xs font-semibold text-foreground">{labels.subagentsTitle}</h2>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {labels.subagentsSummary(
            formatAgentNumber(runningCount, formatValue),
            formatAgentNumber(subagents.length, formatValue),
          )}
        </span>
      </div>
      {subagents.length === 0 ? (
        <p className="m-0 py-4 text-center text-xs text-muted-foreground">
          {labels.subagentsEmpty}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {subagents.map((agent) => (
            <AgentWorkerCard
              key={agent.id}
              agent={agent}
              selected={agent.id === selectedAgentId}
              labels={labels}
              formatValue={formatValue}
              onSelect={onSelectAgent}
            />
          ))}
        </div>
      )}
    </section>
  );
};
