"use client";

import { Brain, Plus, Search } from "lucide-react";
import { useId } from "react";
import {
  AGENT_MEMORY_SCOPES,
  formatAgentMemoryCount,
  getAgentMemoryScopeLabel,
} from "./agent-memory-screen.a-model.js";
import type {
  AgentMemoryScopeFilter,
  AgentMemoryScreenLabels,
} from "./agent-memory-screen.types.js";
import {
  agentMemoryHeaderClass,
  agentMemoryInputClass,
  agentMemoryPrimaryBtnClass,
  agentMemoryScopeChipVariants,
} from "./agent-memory-screen.variants.js";

const AgentMemoryTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentMemoryScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Brain className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
    </div>
    {workspaceName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {workspaceName}
      </span>
    )}
    <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
      {subtitle ?? labels.defaultSubtitle}
    </p>
  </div>
);

const AgentMemoryHeaderActions = ({
  pendingCount,
  activeCount,
  labels,
  formatValue,
  onOpenAddDialog,
}: {
  pendingCount: number;
  activeCount: number;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onOpenAddDialog: () => void;
}) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    {pendingCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-warning/14 px-2 font-mono text-[10.5px] font-medium text-warning tabular-nums">
        {labels.pendingCountBadge(formatAgentMemoryCount(pendingCount, formatValue))}
      </span>
    )}
    <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      {labels.activeCountBadge(formatAgentMemoryCount(activeCount, formatValue))}
    </span>
    <button type="button" onClick={onOpenAddDialog} className={agentMemoryPrimaryBtnClass}>
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{labels.addMemoryAction}</span>
    </button>
  </div>
);

const AgentMemorySearchBox = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentMemoryScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const searchId = useId();
  return (
    <div className="relative w-full @[640px]:w-56 @[640px]:shrink-0">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentMemoryInputClass} pl-7`}
      />
    </div>
  );
};

const AgentMemoryScopeFilters = ({
  activeScope,
  scopeCounts,
  totalCount,
  labels,
  formatValue,
  onScopeChange,
}: {
  activeScope: AgentMemoryScopeFilter;
  scopeCounts: Readonly<Record<string, number>>;
  totalCount: number;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onScopeChange: (scope: AgentMemoryScopeFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.scopeFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={activeScope === "all"}
      onClick={() => onScopeChange("all")}
      className={agentMemoryScopeChipVariants({ active: activeScope === "all" })}
    >
      <span>{labels.scopeAll}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentMemoryCount(totalCount, formatValue)}
      </span>
    </button>
    {AGENT_MEMORY_SCOPES.map((scope) => {
      const count = Object.hasOwn(scopeCounts, scope) ? (scopeCounts[scope] ?? 0) : 0;
      const active = activeScope === scope;
      return (
        <button
          key={scope}
          type="button"
          aria-pressed={active}
          onClick={() => onScopeChange(scope)}
          className={agentMemoryScopeChipVariants({ active })}
        >
          <span>{getAgentMemoryScopeLabel(scope, labels)}</span>
          <span className="font-mono text-[10.5px] tabular-nums">
            {formatAgentMemoryCount(count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export interface AgentMemoryHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  pendingCount: number;
  activeCount: number;
  scopeCounts: Readonly<Record<string, number>>;
  searchQuery: string;
  activeScope: AgentMemoryScopeFilter;
  labels: AgentMemoryScreenLabels;
  formatValue?: (val: number) => string;
  onSearchChange: (query: string) => void;
  onScopeChange: (scope: AgentMemoryScopeFilter) => void;
  onOpenAddDialog: () => void;
}

export const AgentMemoryHeader = (props: AgentMemoryHeaderProps) => (
  <header data-slot="agent-memory-header" className={agentMemoryHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentMemoryTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <AgentMemoryHeaderActions
        pendingCount={props.pendingCount}
        activeCount={props.activeCount}
        labels={props.labels}
        formatValue={props.formatValue}
        onOpenAddDialog={props.onOpenAddDialog}
      />
    </div>
    <div className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentMemorySearchBox
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
      <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[640px]:block" />
      <AgentMemoryScopeFilters
        activeScope={props.activeScope}
        scopeCounts={props.scopeCounts}
        totalCount={props.activeCount}
        labels={props.labels}
        formatValue={props.formatValue}
        onScopeChange={props.onScopeChange}
      />
    </div>
  </header>
);
