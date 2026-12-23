"use client";

import { History, Search } from "lucide-react";
import { useId } from "react";
import {
  AGENT_ACTIVITY_APPROVAL_MODES,
  formatAgentActivityCount,
  getAgentActivityApprovalLabel,
  type AgentActivityAppFacet,
} from "./agent-activity-screen.a-model.js";
import type {
  AgentActivityApprovalFilter,
  AgentActivityScreenLabels,
} from "./agent-activity-screen.types.js";
import {
  agentActivityFilterChipVariants,
  agentActivityHeaderClass,
  agentActivityInputClass,
} from "./agent-activity-screen.variants.js";

const AgentActivitySummaryBadges = ({
  totalCount,
  undoableCount,
  undoneCount,
  labels,
  formatValue,
}: {
  totalCount: number;
  undoableCount: number;
  undoneCount: number;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      {labels.totalCountBadge(formatAgentActivityCount(totalCount, formatValue))}
    </span>
    {undoableCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-warning/14 px-2 font-mono text-[10.5px] font-medium text-warning tabular-nums">
        {labels.undoableCountBadge(formatAgentActivityCount(undoableCount, formatValue))}
      </span>
    )}
    {undoneCount > 0 && (
      <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {labels.undoneCountBadge(formatAgentActivityCount(undoneCount, formatValue))}
      </span>
    )}
  </div>
);

const AgentActivityTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentActivityScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <History className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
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

const AgentActivitySearchField = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentActivityScreenLabels;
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
        className={`${agentActivityInputClass} pl-7`}
      />
    </div>
  );
};

const AgentActivityApprovalFilterRow = ({
  selectedApprovalMode,
  labels,
  onApprovalModeChange,
}: {
  selectedApprovalMode: AgentActivityApprovalFilter;
  labels: AgentActivityScreenLabels;
  onApprovalModeChange: (mode: AgentActivityApprovalFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.approvalFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={selectedApprovalMode === "all"}
      onClick={() => onApprovalModeChange("all")}
      className={agentActivityFilterChipVariants({ active: selectedApprovalMode === "all" })}
    >
      {labels.approvalAll}
    </button>
    {AGENT_ACTIVITY_APPROVAL_MODES.map((mode) => (
      <button
        key={mode}
        type="button"
        aria-pressed={selectedApprovalMode === mode}
        onClick={() => onApprovalModeChange(mode)}
        className={agentActivityFilterChipVariants({ active: selectedApprovalMode === mode })}
      >
        {getAgentActivityApprovalLabel(mode, labels)}
      </button>
    ))}
  </fieldset>
);

const AgentActivityAppFilterRow = ({
  appFacets,
  selectedAppId,
  totalCount,
  labels,
  formatValue,
  onAppFilterChange,
}: {
  appFacets: readonly AgentActivityAppFacet[];
  selectedAppId: string;
  totalCount: number;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onAppFilterChange: (appId: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.appFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={selectedAppId === "all"}
      onClick={() => onAppFilterChange("all")}
      className={agentActivityFilterChipVariants({ active: selectedAppId === "all" })}
    >
      <span>{labels.appAll}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentActivityCount(totalCount, formatValue)}
      </span>
    </button>
    {appFacets.map((facet) => {
      const active = selectedAppId === facet.appId;
      return (
        <button
          key={facet.appId}
          type="button"
          aria-pressed={active}
          onClick={() => onAppFilterChange(facet.appId)}
          className={agentActivityFilterChipVariants({ active })}
        >
          <span className="inline-flex size-3.5 items-center justify-center rounded-[4px] bg-secondary/80 font-mono text-[9.5px] font-semibold text-foreground">
            {facet.monogram}
          </span>
          <span>{facet.appName}</span>
          <span className="font-mono text-[10.5px] tabular-nums">
            {formatAgentActivityCount(facet.count, formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export interface AgentActivityHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  totalCount: number;
  undoableCount: number;
  undoneCount: number;
  appFacets: readonly AgentActivityAppFacet[];
  searchQuery: string;
  selectedAppId: string;
  selectedApprovalMode: AgentActivityApprovalFilter;
  labels: AgentActivityScreenLabels;
  formatValue?: (val: number) => string;
  onSearchChange: (query: string) => void;
  onAppFilterChange: (appId: string) => void;
  onApprovalModeChange: (mode: AgentActivityApprovalFilter) => void;
}

export const AgentActivityHeader = (props: AgentActivityHeaderProps) => (
  <header data-slot="agent-activity-header" className={agentActivityHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentActivityTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <AgentActivitySummaryBadges
        totalCount={props.totalCount}
        undoableCount={props.undoableCount}
        undoneCount={props.undoneCount}
        labels={props.labels}
        formatValue={props.formatValue}
      />
    </div>
    <div className="flex flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentActivitySearchField
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
      <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[640px]:block" />
      <AgentActivityApprovalFilterRow
        selectedApprovalMode={props.selectedApprovalMode}
        labels={props.labels}
        onApprovalModeChange={props.onApprovalModeChange}
      />
      {props.appFacets.length > 0 && (
        <>
          <span aria-hidden="true" className="hidden h-4 w-px bg-border/60 @[960px]:block" />
          <AgentActivityAppFilterRow
            appFacets={props.appFacets}
            selectedAppId={props.selectedAppId}
            totalCount={props.totalCount}
            labels={props.labels}
            formatValue={props.formatValue}
            onAppFilterChange={props.onAppFilterChange}
          />
        </>
      )}
    </div>
  </header>
);
