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
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Brain className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-lg font-semibold text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        {workspaceName && (
          <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
            {workspaceName}
          </span>
        )}
      </div>
      <p className="m-0 text-xs text-muted-foreground">{subtitle ?? labels.defaultSubtitle}</p>
    </div>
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
  <div className="flex flex-wrap items-center gap-2">
    {pendingCount > 0 && (
      <span className="inline-flex items-center rounded-full bg-warning/14 px-2.5 py-1 text-[11px] font-medium text-warning tabular-nums">
        {labels.pendingCountBadge(formatAgentMemoryCount(pendingCount, formatValue))}
      </span>
    )}
    <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground tabular-nums">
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
    <div className="relative w-full @[720px]:max-w-xs">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentMemoryInputClass} pl-8`}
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
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.scopeFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={activeScope === "all"}
      onClick={() => onScopeChange("all")}
      className={agentMemoryScopeChipVariants({ active: activeScope === "all" })}
    >
      <span>{labels.scopeAll}</span>
      <span className="font-mono text-[11px] tabular-nums">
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
          <span className="font-mono text-[11px] tabular-nums">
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
    <div className="flex flex-wrap items-start justify-between gap-3">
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
    <div className="flex flex-col gap-2.5 @[720px]:flex-row @[720px]:items-center @[720px]:justify-between">
      <AgentMemorySearchBox
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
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
