"use client";

/**
 * AgentsDirectoryScreen 确定性 SVG 像素徽标组件与顶部标题/搜索筛选工具栏。
 */
import { Plus, Search, Users } from "lucide-react";
import {
  buildAgentPixelMark,
  DIRECTORY_STATUS_ORDER,
  formatDirectoryNumber,
  getDirectoryStatusLabel,
} from "./agents-directory-screen.a-model.js";
import type {
  AgentDirectoryStatusFilter,
  AgentsDirectoryLabels,
} from "./agents-directory-screen.types.js";
import {
  agentsDirectoryFilterChipVariants,
  agentsDirectoryInputClass,
  agentsDirectoryPrimaryButtonClass,
} from "./agents-directory-screen.variants.js";

export interface AgentPixelMarkProps {
  name: string;
  size?: number;
  slot?: string;
}

export const AgentPixelMark = ({
  name,
  size = 36,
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
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentDirectoryStatusFilter) => void;
  onSearchQueryChange: (query: string) => void;
  onOpenCreate: () => void;
}

const DirectoryHeaderActions = (
  props: Pick<
    DirectoryHeaderBarProps,
    "totalCount" | "activeCount" | "labels" | "formatValue" | "onOpenCreate"
  >,
) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
      {props.labels.totalAgentsSummary(formatDirectoryNumber(props.totalCount, props.formatValue))}
    </span>
    <span className="rounded-full bg-success/12 px-2.5 py-0.5 text-[11px] font-medium text-success">
      {props.labels.activeAgentsSummary(
        formatDirectoryNumber(props.activeCount, props.formatValue),
      )}
    </span>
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

const DirectoryHeaderTop = (
  props: Pick<
    DirectoryHeaderBarProps,
    | "title"
    | "subtitle"
    | "teamName"
    | "totalCount"
    | "activeCount"
    | "labels"
    | "formatValue"
    | "onOpenCreate"
  >,
) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Users className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
          {props.teamName && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {props.teamName}
            </span>
          )}
        </div>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
    </div>
    <DirectoryHeaderActions
      totalCount={props.totalCount}
      activeCount={props.activeCount}
      labels={props.labels}
      formatValue={props.formatValue}
      onOpenCreate={props.onOpenCreate}
    />
  </div>
);

const DirectoryFilterRow = (
  props: Pick<
    DirectoryHeaderBarProps,
    "statusFilter" | "searchQuery" | "labels" | "onStatusFilterChange" | "onSearchQueryChange"
  >,
) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="relative w-full max-w-xs">
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={props.searchQuery}
        onChange={(ev) => props.onSearchQueryChange(ev.target.value)}
        aria-label={props.labels.searchAriaLabel}
        placeholder={props.labels.searchPlaceholder}
        className={`${agentsDirectoryInputClass} pl-8`}
      />
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{props.labels.filterLegend}</legend>
      <button
        type="button"
        aria-pressed={props.statusFilter === "all"}
        onClick={() => props.onStatusFilterChange("all")}
        className={agentsDirectoryFilterChipVariants({ active: props.statusFilter === "all" })}
      >
        {props.labels.filterAll}
      </button>
      {DIRECTORY_STATUS_ORDER.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={props.statusFilter === status}
          onClick={() => props.onStatusFilterChange(status)}
          className={agentsDirectoryFilterChipVariants({ active: props.statusFilter === status })}
        >
          {getDirectoryStatusLabel(status, props.labels)}
        </button>
      ))}
    </fieldset>
  </div>
);

export const DirectoryHeaderBar = (props: DirectoryHeaderBarProps) => (
  <header
    data-slot="agents-directory-header"
    className="flex shrink-0 flex-col gap-3 border-b border-border bg-card px-5 py-3.5"
  >
    <DirectoryHeaderTop
      title={props.title}
      subtitle={props.subtitle}
      teamName={props.teamName}
      totalCount={props.totalCount}
      activeCount={props.activeCount}
      labels={props.labels}
      formatValue={props.formatValue}
      onOpenCreate={props.onOpenCreate}
    />
    <DirectoryFilterRow
      statusFilter={props.statusFilter}
      searchQuery={props.searchQuery}
      labels={props.labels}
      onStatusFilterChange={props.onStatusFilterChange}
      onSearchQueryChange={props.onSearchQueryChange}
    />
  </header>
);
