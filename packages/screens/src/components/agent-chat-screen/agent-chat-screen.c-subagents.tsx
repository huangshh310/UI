"use client";

import { Bot, ChevronDown, Home } from "lucide-react";
import { clampAgentProgress, formatAgentNumber } from "./agent-chat-screen.a-model.js";
import type {
  AgentChatScreenLabels,
  AgentWorkerItem,
  AgentWorkerStatus,
} from "./agent-chat-screen.types.js";
import {
  agentChatStatusDotVariants,
  agentChatWorkerCardVariants,
} from "./agent-chat-screen.variants.js";

export const AgentThreadHeader = ({
  sessionTitle,
  orchestratorName,
  orchestratorStatus,
  labels,
}: {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus: AgentWorkerStatus;
  labels: AgentChatScreenLabels;
}) => (
  <header className="flex h-12 shrink-0 items-center justify-between gap-3 px-4">
    <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
      <Home className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="shrink-0 text-muted-foreground">首页</span>
      <span className="shrink-0 text-muted-foreground/60" aria-hidden="true">
        /
      </span>
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">
        {sessionTitle ?? orchestratorName ?? labels.chatPanelLabel}
      </h2>
      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
    </div>
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
      <span
        aria-hidden="true"
        className={agentChatStatusDotVariants({ status: orchestratorStatus })}
      />
      <span>{labels.statusLabels[orchestratorStatus]}</span>
    </span>
  </header>
);

const AgentSelectedDetail = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentWorkerItem;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const progress = clampAgentProgress(agent.progress);
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-secondary/45 px-3 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-medium text-foreground">{agent.name}</span>
          <span className="truncate text-muted-foreground">· {agent.role}</span>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {labels.statusLabels[agent.status]}
          {agent.updatedAt ? ` · ${agent.updatedAt}` : ""}
        </span>
      </div>
      <p className="m-0 text-[12px] leading-snug text-foreground/90">{agent.currentStep}</p>
      <div className="flex items-center gap-2">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-signal transition-[width] duration-(--ui-duration-normal)"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {formatAgentNumber(progress, formatValue)}%
        </span>
      </div>
      {agent.summary && <p className="m-0 text-[11px] text-muted-foreground">{agent.summary}</p>}
    </div>
  );
};

export interface AgentSubagentsPanelProps {
  subagents: readonly AgentWorkerItem[];
  selectedAgentId: string;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentWorkerItem) => void;
}

const AgentWorkerPill = ({
  agent,
  selected,
  onSelect,
}: {
  agent: AgentWorkerItem;
  selected: boolean;
  onSelect: (agent: AgentWorkerItem) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-chat-worker-card"
    onClick={() => onSelect(agent)}
    className={agentChatWorkerCardVariants({ selected })}
  >
    <Bot className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
    <span>{agent.name}</span>
    <span aria-hidden="true" className={agentChatStatusDotVariants({ status: agent.status })} />
  </button>
);

export const AgentSubagentsPanel = ({
  subagents,
  selectedAgentId,
  labels,
  formatValue,
  onSelectAgent,
}: AgentSubagentsPanelProps) => {
  const runningCount = subagents.filter((item) => item.status === "running").length;
  const activeAgent = subagents.find((item) => item.id === selectedAgentId) ?? subagents[0];

  return (
    <section data-slot="agent-chat-subagents" className="flex flex-col gap-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
          {labels.subagentsTitle}
        </h3>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {labels.subagentsSummary(
            formatAgentNumber(runningCount, formatValue),
            formatAgentNumber(subagents.length, formatValue),
          )}
        </span>
      </div>
      {subagents.length === 0 ? (
        <p className="m-0 py-2 text-xs text-muted-foreground">{labels.subagentsEmpty}</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {subagents.map((agent) => (
              <AgentWorkerPill
                key={agent.id}
                agent={agent}
                selected={agent.id === selectedAgentId}
                onSelect={onSelectAgent}
              />
            ))}
          </div>
          {activeAgent && (
            <AgentSelectedDetail agent={activeAgent} labels={labels} formatValue={formatValue} />
          )}
        </>
      )}
    </section>
  );
};
