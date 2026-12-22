"use client";

/**
 * AgentsDirectoryScreen 沉静留白风格的团队智能体卡片网格。
 */
import { Clock } from "lucide-react";
import {
  formatDirectoryNumber,
  getDirectoryStatusLabel,
} from "./agents-directory-screen.a-model.js";
import { AgentPixelMark } from "./agents-directory-screen.b-mark.js";
import type { AgentDirectoryItem, AgentsDirectoryLabels } from "./agents-directory-screen.types.js";
import {
  agentsDirectoryCardVariants,
  agentsDirectoryScrollAreaClass,
  agentsDirectoryStatusBadgeVariants,
} from "./agents-directory-screen.variants.js";

interface DirectoryAgentCardProps {
  agent: AgentDirectoryItem;
  selected: boolean;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelect: (agentId: string) => void;
}

const DirectoryAgentCard = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: DirectoryAgentCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agents-directory-card"
    data-agent-id={agent.id}
    data-status={agent.status}
    onClick={() => onSelect(agent.id)}
    className={agentsDirectoryCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1">
          <AgentPixelMark name={agent.name} size={32} />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{agent.name}</h2>
          <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{agent.role}</p>
        </div>
      </div>
      <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
        {getDirectoryStatusLabel(agent.status, labels)}
      </span>
    </div>
    <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground">
          {agent.model}
        </span>
        <span className="font-mono">
          {labels.runsCountLabel(formatDirectoryNumber(agent.totalRuns, formatValue))}
        </span>
      </div>
      <span className="inline-flex items-center gap-1 font-mono text-[10px]">
        <Clock className="size-3" aria-hidden="true" />
        {agent.lastActiveAt}
      </span>
    </div>
  </button>
);

export interface DirectoryGridPaneProps {
  regionLabel: string;
  agents: readonly AgentDirectoryItem[];
  selectedAgentId: string;
  hasDrawerOpen: boolean;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}

export const DirectoryGridPane = (props: DirectoryGridPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agents-directory-grid"
    className="flex min-h-0 flex-1 flex-col bg-background"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentsDirectoryScrollAreaClass} p-5`}
    >
      {props.agents.length === 0 ? (
        <p className="m-0 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-xs text-muted-foreground">
          {props.labels.emptyFilterHint}
        </p>
      ) : (
        <div
          className={
            props.hasDrawerOpen
              ? "grid grid-cols-1 gap-4 @[860px]:grid-cols-2"
              : "grid grid-cols-1 gap-4 @[640px]:grid-cols-2 @[1060px]:grid-cols-3"
          }
        >
          {props.agents.map((agent) => (
            <DirectoryAgentCard
              key={agent.id}
              agent={agent}
              selected={agent.id === props.selectedAgentId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={props.onSelectAgent}
            />
          ))}
        </div>
      )}
    </div>
  </section>
);
