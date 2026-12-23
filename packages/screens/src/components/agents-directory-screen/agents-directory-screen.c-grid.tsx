"use client";

/**
 * AgentsDirectoryScreen 智能体目录主区：支持纯白细线卡片网格与通透表格列表双视图。
 */
import { cn } from "@matt-ui/utils";
import { Clock } from "lucide-react";
import {
  formatDirectoryNumber,
  getDirectoryStatusLabel,
  resolveAgentAvatarInitial,
  resolveAgentAvatarToneClass,
} from "./agents-directory-screen.a-model.js";
import { AgentPixelMark } from "./agents-directory-screen.b-mark.js";
import type {
  AgentDirectoryItem,
  AgentDirectoryViewMode,
  AgentsDirectoryLabels,
} from "./agents-directory-screen.types.js";
import {
  agentsDirectoryCardVariants,
  agentsDirectoryListRowVariants,
  agentsDirectoryScrollAreaClass,
  agentsDirectoryStatusBadgeVariants,
} from "./agents-directory-screen.variants.js";

interface DirectoryAgentItemProps {
  agent: AgentDirectoryItem;
  selected: boolean;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelect: (agentId: string) => void;
}

const AgentIdentityBadge = ({ name, compact = false }: { name: string; compact?: boolean }) => (
  <span className="relative inline-flex shrink-0 items-center">
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold",
        compact ? "size-7 text-xs" : "size-9 text-sm",
        resolveAgentAvatarToneClass(name),
      )}
    >
      {resolveAgentAvatarInitial(name)}
    </span>
    <span className="ml-1.5 inline-flex items-center justify-center rounded-md bg-secondary/45 p-0.5">
      <AgentPixelMark name={name} size={compact ? 16 : 20} />
    </span>
  </span>
);

const DirectoryAgentCardFooter = ({
  agent,
  labels,
  formatValue,
}: Pick<DirectoryAgentItemProps, "agent" | "labels" | "formatValue">) => (
  <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5 text-[11px] text-muted-foreground">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground">
        {agent.model}
      </span>
      <span className="font-mono text-[11px] tabular-nums">
        {labels.runsCountLabel(formatDirectoryNumber(agent.totalRuns, formatValue))}
      </span>
      {agent.costLabel && (
        <span className="font-mono text-[11px] text-foreground tabular-nums">
          {agent.costLabel}
        </span>
      )}
    </div>
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3" aria-hidden="true" />
      {agent.lastActiveAt}
    </span>
  </div>
);

const DirectoryAgentCard = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: DirectoryAgentItemProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agents-directory-card"
    data-agent-id={agent.id}
    data-status={agent.status}
    onClick={() => onSelect(agent.id)}
    className={agentsDirectoryCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <AgentIdentityBadge name={agent.name} />
        <div className="min-w-0">
          <h3 className="m-0 truncate text-[13px] font-semibold text-foreground">{agent.name}</h3>
          <p className="m-0 mt-0.5 truncate text-[11.5px] text-muted-foreground">{agent.role}</p>
        </div>
      </div>
      <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
        {getDirectoryStatusLabel(agent.status, labels)}
      </span>
    </div>
    <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {agent.description}
    </p>
    <DirectoryAgentCardFooter agent={agent} labels={labels} formatValue={formatValue} />
  </button>
);

const DirectoryAgentRow = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: DirectoryAgentItemProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agents-directory-card"
    data-agent-id={agent.id}
    data-status={agent.status}
    onClick={() => onSelect(agent.id)}
    className={agentsDirectoryListRowVariants({ selected })}
  >
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <AgentIdentityBadge name={agent.name} compact />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-semibold text-foreground">{agent.name}</span>
          <span className="hidden truncate text-[11.5px] text-muted-foreground @[700px]:inline">
            {agent.role}
          </span>
        </div>
        <p className="m-0 truncate text-[11.5px] text-muted-foreground">{agent.description}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2.5">
      <span className="hidden rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground @[640px]:inline-flex">
        {agent.model}
      </span>
      <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
        {getDirectoryStatusLabel(agent.status, labels)}
      </span>
      <span className="w-20 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.runsCountLabel(formatDirectoryNumber(agent.totalRuns, formatValue))}
      </span>
      {agent.costLabel && (
        <span className="w-16 text-right font-mono text-[11px] text-foreground tabular-nums">
          {agent.costLabel}
        </span>
      )}
      <span className="hidden w-16 text-right font-mono text-[10.5px] text-muted-foreground tabular-nums @[820px]:inline">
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
  viewMode: AgentDirectoryViewMode;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agentId: string) => void;
}

const DirectoryAgentCollection = (props: Omit<DirectoryGridPaneProps, "regionLabel">) => {
  if (props.agents.length === 0) {
    return (
      <div className="p-4">
        <p className="m-0 rounded-xl bg-secondary/45 px-6 py-12 text-center text-xs text-muted-foreground">
          {props.labels.emptyFilterHint}
        </p>
      </div>
    );
  }
  if (props.viewMode === "list") {
    return (
      <div className="flex flex-col">
        {props.agents.map((agent) => (
          <DirectoryAgentRow
            key={agent.id}
            agent={agent}
            selected={agent.id === props.selectedAgentId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectAgent}
          />
        ))}
      </div>
    );
  }
  const gridColsClass = props.hasDrawerOpen
    ? "grid grid-cols-1 gap-3 @[860px]:grid-cols-2"
    : "grid grid-cols-1 gap-3 @[640px]:grid-cols-2 @[1060px]:grid-cols-3";
  return (
    <div className={gridColsClass}>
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
  );
};

export const DirectoryGridPane = (props: DirectoryGridPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agents-directory-grid"
    data-view-mode={props.viewMode}
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(agentsDirectoryScrollAreaClass, props.viewMode === "grid" ? "p-4" : "p-0")}
    >
      <DirectoryAgentCollection
        agents={props.agents}
        selectedAgentId={props.selectedAgentId}
        hasDrawerOpen={props.hasDrawerOpen}
        viewMode={props.viewMode}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectAgent={props.onSelectAgent}
      />
    </div>
  </section>
);
