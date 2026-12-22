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
  <div className="flex flex-wrap items-center gap-2">
    <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground tabular-nums">
      {labels.totalCountBadge(formatAgentActivityCount(totalCount, formatValue))}
    </span>
    {undoableCount > 0 && (
      <span className="inline-flex items-center rounded-full bg-warning/14 px-2.5 py-1 text-[11px] font-medium text-warning tabular-nums">
        {labels.undoableCountBadge(formatAgentActivityCount(undoableCount, formatValue))}
      </span>
    )}
    {undoneCount > 0 && (
      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground tabular-nums">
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
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <History className="size-4" aria-hidden="true" />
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
        className={`${agentActivityInputClass} pl-8`}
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
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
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
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.appFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={selectedAppId === "all"}
      onClick={() => onAppFilterChange("all")}
      className={agentActivityFilterChipVariants({ active: selectedAppId === "all" })}
    >
      <span>{labels.appAll}</span>
      <span className="font-mono text-[11px] tabular-nums">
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
          <span className="inline-flex size-4 items-center justify-center rounded bg-secondary font-mono text-[10px] font-semibold text-foreground">
            {facet.monogram}
          </span>
          <span>{facet.appName}</span>
          <span className="font-mono text-[11px] tabular-nums">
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
    <div className="flex flex-wrap items-start justify-between gap-3">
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
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-2.5 @[720px]:flex-row @[720px]:items-center @[720px]:justify-between">
        <AgentActivitySearchField
          searchQuery={props.searchQuery}
          labels={props.labels}
          onSearchChange={props.onSearchChange}
        />
        <AgentActivityApprovalFilterRow
          selectedApprovalMode={props.selectedApprovalMode}
          labels={props.labels}
          onApprovalModeChange={props.onApprovalModeChange}
        />
      </div>
      {props.appFacets.length > 0 && (
        <AgentActivityAppFilterRow
          appFacets={props.appFacets}
          selectedAppId={props.selectedAppId}
          totalCount={props.totalCount}
          labels={props.labels}
          formatValue={props.formatValue}
          onAppFilterChange={props.onAppFilterChange}
        />
      )}
    </div>
  </header>
);
