"use client";

/**
 * AgentsDirectoryScreen 确定性 SVG 像素徽标组件与单行紧凑顶栏工具条。
 */
import { LayoutGrid, List, Plus, Search } from "lucide-react";
import {
  buildAgentPixelMark,
  DIRECTORY_STATUS_ORDER,
  formatDirectoryNumber,
  getDirectoryStatusLabel,
} from "./agents-directory-screen.a-model.js";
import type {
  AgentDirectoryStatusFilter,
  AgentDirectoryViewMode,
  AgentsDirectoryLabels,
} from "./agents-directory-screen.types.js";
import {
  agentsDirectoryFilterChipVariants,
  agentsDirectoryHeaderClass,
  agentsDirectoryInputClass,
  agentsDirectoryPrimaryButtonClass,
  agentsDirectoryViewToggleVariants,
} from "./agents-directory-screen.variants.js";

export interface AgentPixelMarkProps {
  name: string;
  size?: number;
  slot?: string;
}

export const AgentPixelMark = ({
  name,
  size = 24,
  slot = "agents-directory-pixel-mark",
}: AgentPixelMarkProps) => {
  const spec = buildAgentPixelMark(name);
  return (
    <svg
      aria-hidden="true"
      data-slot={slot}
      data-pixel-pattern={spec.patternKey}
      data-pixel-seed={spec.seedHex}
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className="shrink-0"
    >
      {spec.cells.map((cell) => {
        const fill =
          cell.tone === "primary"
            ? spec.fillToken
            : cell.tone === "accent"
              ? spec.accentToken
              : spec.emptyToken;
        return (
          <rect
            key={`${cell.row}-${cell.col}`}
            x={2 + cell.col * 5}
            y={2 + cell.row * 5}
            width={4}
            height={4}
            rx={1}
            fill={fill}
            fillOpacity={cell.tone === "off" ? 0.35 : cell.tone === "accent" ? 0.72 : 1}
          />
        );
      })}
    </svg>
  );
};

export interface DirectoryHeaderBarProps {
  title: string;
  subtitle?: string;
  teamName?: string;
  totalCount: number;
  activeCount: number;
  statusFilter: AgentDirectoryStatusFilter;
  searchQuery: string;
  viewMode: AgentDirectoryViewMode;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentDirectoryStatusFilter) => void;
  onSearchQueryChange: (query: string) => void;
  onViewModeChange: (mode: AgentDirectoryViewMode) => void;
  onOpenCreate: () => void;
}

const DirectoryStatusTabs = ({
  statusFilter,
  labels,
  onStatusFilterChange,
}: Pick<DirectoryHeaderBarProps, "statusFilter" | "labels" | "onStatusFilterChange">) => (
  <fieldset className="m-0 inline-flex h-7 flex-wrap items-center gap-0.5 rounded-lg border-0 bg-secondary/60 p-0.5">
    <legend className="sr-only">{labels.filterLegend}</legend>
    <button
      type="button"
      aria-pressed={statusFilter === "all"}
      onClick={() => onStatusFilterChange("all")}
      className={agentsDirectoryFilterChipVariants({ active: statusFilter === "all" })}
    >
      {labels.filterAll}
    </button>
    {DIRECTORY_STATUS_ORDER.map((status) => (
      <button
        key={status}
        type="button"
        aria-pressed={statusFilter === status}
        onClick={() => onStatusFilterChange(status)}
        className={agentsDirectoryFilterChipVariants({ active: statusFilter === status })}
      >
        {getDirectoryStatusLabel(status, labels)}
      </button>
    ))}
  </fieldset>
);

const DirectoryViewToggle = ({
  viewMode,
  labels,
  onViewModeChange,
}: Pick<DirectoryHeaderBarProps, "viewMode" | "labels" | "onViewModeChange">) => (
  <fieldset className="m-0 inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg border-0 bg-card p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <legend className="sr-only">{labels.viewModeLegend ?? "切换目录展示视图"}</legend>
    <button
      type="button"
      aria-label={labels.gridViewAriaLabel ?? "卡片网格视图"}
      aria-pressed={viewMode === "grid"}
      data-slot="agents-directory-view-grid"
      onClick={() => onViewModeChange("grid")}
      className={agentsDirectoryViewToggleVariants({ active: viewMode === "grid" })}
    >
      <LayoutGrid className="size-3.5" aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label={labels.listViewAriaLabel ?? "列表视图"}
      aria-pressed={viewMode === "list"}
      data-slot="agents-directory-view-list"
      onClick={() => onViewModeChange("list")}
      className={agentsDirectoryViewToggleVariants({ active: viewMode === "list" })}
    >
      <List className="size-3.5" aria-hidden="true" />
    </button>
  </fieldset>
);

const DirectoryHeaderActions = (
  props: Pick<DirectoryHeaderBarProps, "viewMode" | "labels" | "onViewModeChange" | "onOpenCreate">,
) => (
  <div className="flex shrink-0 items-center gap-1.5">
    <DirectoryViewToggle
      viewMode={props.viewMode}
      labels={props.labels}
      onViewModeChange={props.onViewModeChange}
    />
    <button
      type="button"
      data-slot="agents-directory-create-trigger"
      onClick={props.onOpenCreate}
      className={agentsDirectoryPrimaryButtonClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      <span>{props.labels.createButtonLabel}</span>
    </button>
  </div>
);

export const DirectoryHeaderBar = (props: DirectoryHeaderBarProps) => (
  <header
    data-slot="agents-directory-header"
    className="flex shrink-0 flex-col border-b border-border/60 bg-card"
  >
    <div className={`${agentsDirectoryHeaderClass} border-b-0`}>
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{props.title}</h2>
        {props.teamName && (
          <span className="hidden rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground @[640px]:inline">
            {props.teamName}
          </span>
        )}
        <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {props.labels.totalAgentsSummary(
            formatDirectoryNumber(props.totalCount, props.formatValue),
          )}
        </span>
      </div>
      <DirectoryHeaderActions
        viewMode={props.viewMode}
        labels={props.labels}
        onViewModeChange={props.onViewModeChange}
        onOpenCreate={props.onOpenCreate}
      />
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-1.5">
      <DirectoryStatusTabs
        statusFilter={props.statusFilter}
        labels={props.labels}
        onStatusFilterChange={props.onStatusFilterChange}
      />
      <div className="relative w-52">
        <Search
          className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={props.searchQuery}
          onChange={(ev) => props.onSearchQueryChange(ev.target.value)}
          aria-label={props.labels.searchAriaLabel}
          placeholder={props.labels.searchPlaceholder}
          className={`${agentsDirectoryInputClass} pl-7`}
        />
      </div>
    </div>
  </header>
);
