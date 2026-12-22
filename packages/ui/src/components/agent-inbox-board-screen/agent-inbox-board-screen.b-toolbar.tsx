"use client";

/**
 * AgentInboxBoardScreen 顶部摘要条与搜索、智能体筛选工具栏。
 */
import { Bot, Inbox, RotateCcw, Search, X } from "lucide-react";
import { formatInboxNumber } from "./agent-inbox-board-screen.a-model.js";
import type {
  AgentInboxAgentOption,
  AgentInboxBoardLabels,
  AgentInboxColumnKey,
} from "./agent-inbox-board-screen.types.js";
import {
  agentInboxColumnBadgeVariants,
  agentInboxFilterChipVariants,
  agentInboxIconButtonClass,
  agentInboxInputClass,
  agentInboxSecondaryButtonClass,
} from "./agent-inbox-board-screen.variants.js";

export interface InboxHeaderBarProps {
  title: string;
  subtitle?: string;
  counts: Readonly<Record<AgentInboxColumnKey, number>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
}

export const InboxHeaderBar = ({
  title,
  subtitle,
  counts,
  labels,
  formatValue,
}: InboxHeaderBarProps) => (
  <header
    data-slot="agent-inbox-header"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Inbox className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="m-0 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentInboxColumnBadgeVariants({ column: "needs_you" })}>
        {labels.needsYouSummary(formatInboxNumber(counts.needs_you, formatValue))}
      </span>
      <span className={agentInboxColumnBadgeVariants({ column: "running" })}>
        {labels.runningSummary(formatInboxNumber(counts.running, formatValue))}
      </span>
      <span className={agentInboxColumnBadgeVariants({ column: "done" })}>
        {labels.doneSummary(formatInboxNumber(counts.done, formatValue))}
      </span>
    </div>
  </header>
);

const InboxSearchInput = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: AgentInboxBoardLabels;
  onQueryChange: (value: string) => void;
}) => (
  <div className="relative flex items-center">
    <Search
      className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
      aria-hidden="true"
    />
    <input
      type="search"
      aria-label={labels.searchLabel}
      placeholder={labels.searchPlaceholder}
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      className={`${agentInboxInputClass} w-56 pl-8 pr-7`}
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onQueryChange("")}
        className={`${agentInboxIconButtonClass} absolute right-0.5`}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const InboxAgentFilterChips = ({
  agents,
  agentFilter,
  labels,
  onAgentFilterChange,
}: {
  agents: readonly AgentInboxAgentOption[];
  agentFilter: string;
  labels: AgentInboxBoardLabels;
  onAgentFilterChange: (agentId: string) => void;
}) => (
  <fieldset
    data-slot="agent-inbox-agent-filter"
    className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
  >
    <legend className="sr-only">{labels.agentFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={agentFilter === "all"}
      onClick={() => onAgentFilterChange("all")}
      className={agentInboxFilterChipVariants({ active: agentFilter === "all" })}
    >
      {labels.agentFilterAll}
    </button>
    {agents.map((agent) => (
      <button
        key={agent.id}
        type="button"
        aria-pressed={agentFilter === agent.id}
        onClick={() => onAgentFilterChange(agent.id)}
        className={agentInboxFilterChipVariants({ active: agentFilter === agent.id })}
      >
        <Bot className="size-3" aria-hidden="true" />
        <span>{agent.name}</span>
      </button>
    ))}
  </fieldset>
);

export interface InboxFilterToolbarProps {
  query: string;
  agentFilter: string;
  agents: readonly AgentInboxAgentOption[];
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onQueryChange: (query: string) => void;
  onAgentFilterChange: (agentId: string) => void;
  onResetFilters: () => void;
}

export const InboxFilterToolbar = (props: InboxFilterToolbarProps) => (
  <div
    data-slot="agent-inbox-toolbar"
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5"
  >
    <div className="flex flex-wrap items-center gap-2">
      <InboxSearchInput
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <InboxAgentFilterChips
        agents={props.agents}
        agentFilter={props.agentFilter}
        labels={props.labels}
        onAgentFilterChange={props.onAgentFilterChange}
      />
    </div>
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">
        {props.labels.filteredSummary(
          formatInboxNumber(props.matchedCount, props.formatValue),
          formatInboxNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.hasActiveFilters && (
        <button
          type="button"
          onClick={props.onResetFilters}
          className={agentInboxSecondaryButtonClass}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{props.labels.resetFilters}</span>
        </button>
      )}
    </div>
  </div>
);
