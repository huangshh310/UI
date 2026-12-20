"use client";

import { AlertTriangle, ChevronLeft, Folder, GitBranch, Search, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { ResolvedAgent } from "./repo-map.layout.js";
import { AgentPixelMark } from "./repo-map.tile.js";
import type { RepoMapLabels, RepoMapStatusFilter, RepoMapWeightMode } from "./repo-map.types.js";

const FILTER_KEYS: readonly RepoMapStatusFilter[] = ["all", "changed", "active", "conflict"];

function AgentChipsBar({
  agents,
  selectedAgentId,
  labels,
  formatValue,
  onToggleAgent,
}: {
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onToggleAgent: (id: string) => void;
}) {
  if (agents.length === 0) return null;
  return (
    <fieldset data-slot="repo-map-agents" aria-label={labels.agentsGroup}>
      {agents.map((agent) => {
        const active = selectedAgentId === agent.id;
        const countText = formatValue(agent.touchedCount);
        return (
          <button
            key={agent.id}
            type="button"
            data-slot="repo-map-agent"
            data-dim={selectedAgentId !== null && !active ? "true" : undefined}
            aria-pressed={active}
            aria-label={labels.agentChip(agent.name, countText)}
            style={{ "--rpm-c": agent.resolvedColor } as CSSProperties}
            onClick={() => onToggleAgent(agent.id)}
          >
            <AgentPixelMark
              seed={agent.id}
              color={agent.resolvedColor}
              busy={Boolean(agent.file && agent.actionType === "edit")}
            />
            <span>{agent.name}</span>
            <span data-slot="repo-map-agent-count">{countText}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface RepoMapHeaderProps {
  titleId: string;
  title: ReactNode;
  branch?: ReactNode;
  showMetrics: boolean;
  changedCount: number;
  totalCount: number;
  conflictCount: number;
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onToggleAgent: (id: string) => void;
}

export function RepoMapHeader(props: RepoMapHeaderProps) {
  const { labels, formatValue } = props;
  return (
    <header data-slot="repo-map-bar">
      <div data-slot="repo-map-top">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: "var(--rpm-strong)" }}
          >
            <Folder
              className="size-4 shrink-0"
              style={{ color: "var(--ui-signal)" }}
              aria-hidden="true"
            />
            <span id={props.titleId} className="truncate">
              {props.title}
            </span>
          </span>
          {props.branch && (
            <span data-slot="repo-map-branch">
              <GitBranch className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{props.branch}</span>
            </span>
          )}
          {props.showMetrics && props.conflictCount > 0 && (
            <span data-slot="repo-map-conflict-pill" data-testid="repo-map-conflict">
              <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
              <span>{labels.conflictPill(formatValue(props.conflictCount))}</span>
            </span>
          )}
        </div>
        {props.showMetrics && (
          <span className="text-[12px]" style={{ color: "var(--rpm-muted)" }}>
            {labels.changedSummary(formatValue(props.changedCount), formatValue(props.totalCount))}
          </span>
        )}
      </div>
      {props.showMetrics && (
        <AgentChipsBar
          agents={props.agents}
          selectedAgentId={props.selectedAgentId}
          labels={labels}
          formatValue={formatValue}
          onToggleAgent={props.onToggleAgent}
        />
      )}
    </header>
  );
}

function SearchBox({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: RepoMapLabels;
  onQueryChange: (q: string) => void;
}) {
  return (
    <label data-slot="repo-map-search" aria-label={labels.searchAriaLabel}>
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <input
        type="text"
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearch}
          onClick={() => onQueryChange("")}
          className="cursor-pointer border-0 bg-transparent p-0 text-current"
        >
          <X className="size-3" />
        </button>
      )}
    </label>
  );
}

interface SearchFilterProps {
  searchable: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  filterable: boolean;
  statusFilter: RepoMapStatusFilter;
  onStatusFilterChange: (next: RepoMapStatusFilter) => void;
  drilledFolder: string | null;
  onClearDrill: () => void;
  labels: RepoMapLabels;
}

function SearchAndFilterGroup(props: SearchFilterProps) {
  const { labels } = props;
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {props.drilledFolder && (
        <button
          type="button"
          onClick={props.onClearDrill}
          className="inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] border-0 px-2 text-[11.5px] font-medium"
          style={{ background: "var(--rpm-subtle)", color: "var(--rpm-strong)" }}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          <span>{labels.backToAll(props.drilledFolder)}</span>
        </button>
      )}
      {props.searchable && (
        <SearchBox query={props.query} labels={labels} onQueryChange={props.onQueryChange} />
      )}
      {props.filterable && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.statusFilterGroup}>
          {FILTER_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={props.statusFilter === key}
              onClick={() => props.onStatusFilterChange(key)}
            >
              {labels.statusFilters[key]}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

function WeightAndDepthGroup(props: {
  weightModes?: readonly RepoMapWeightMode[];
  weightMode: RepoMapWeightMode;
  onWeightModeChange: (next: RepoMapWeightMode) => void;
  depthOptions?: readonly number[];
  depth: number;
  onDepthChange: (next: number) => void;
  labels: RepoMapLabels;
}) {
  const { labels } = props;
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {props.weightModes && props.weightModes.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.weightModeGroup}>
          {props.weightModes.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={props.weightMode === mode}
              onClick={() => props.onWeightModeChange(mode)}
            >
              {labels.weightModes[mode]}
            </button>
          ))}
        </fieldset>
      )}
      {props.depthOptions && props.depthOptions.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.depthGroup}>
          {props.depthOptions.map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={props.depth === lvl}
              onClick={() => props.onDepthChange(lvl)}
            >
              {labels.depthLevel(lvl)}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

interface RepoMapExtBarProps extends SearchFilterProps {
  weightModes?: readonly RepoMapWeightMode[];
  weightMode: RepoMapWeightMode;
  onWeightModeChange: (next: RepoMapWeightMode) => void;
  depthOptions?: readonly number[];
  depth: number;
  onDepthChange: (next: number) => void;
}

export function RepoMapExtBar(props: RepoMapExtBarProps) {
  const hasWeight = Boolean(props.weightModes && props.weightModes.length > 1);
  const hasDepth = Boolean(props.depthOptions && props.depthOptions.length > 1);
  if (!props.searchable && !props.filterable && !hasWeight && !hasDepth && !props.drilledFolder)
    return null;
  return (
    <div data-slot="repo-map-ext">
      <SearchAndFilterGroup {...props} />
      <WeightAndDepthGroup {...props} />
    </div>
  );
}
