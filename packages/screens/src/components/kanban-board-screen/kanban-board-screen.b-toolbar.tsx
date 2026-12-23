"use client";

/**
 * KanbanBoardScreen 顶部标题栏、双视图切换器与筛选排序栏。
 */
import { KanbanSquare, LayoutList, Plus, RotateCcw, Search, X } from "lucide-react";
import {
  formatKanbanNumber,
  getKanbanPriorityLabel,
  KANBAN_PRIORITY_ORDER,
} from "./kanban-board-screen.a-model.js";
import type {
  KanbanBoardLabels,
  KanbanPriorityFilter,
  KanbanSortBy,
  KanbanViewMode,
} from "./kanban-board-screen.types.js";
import {
  kanbanFilterChipVariants,
  kanbanIconButtonClass,
  kanbanInputClass,
  kanbanPrimaryButtonClass,
  kanbanSecondaryButtonClass,
  kanbanSelectClass,
  kanbanViewSegmentVariants,
} from "./kanban-board-screen.variants.js";

const KanbanViewSwitcher = ({
  viewMode,
  labels,
  onViewModeChange,
}: {
  viewMode: KanbanViewMode;
  labels: KanbanBoardLabels;
  onViewModeChange: (mode: KanbanViewMode) => void;
}) => (
  <fieldset
    data-slot="kanban-view-switcher"
    className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/65 p-0.5"
  >
    <legend className="sr-only">{labels.viewSwitcherLegend}</legend>
    <button
      type="button"
      aria-pressed={viewMode === "board"}
      onClick={() => onViewModeChange("board")}
      className={kanbanViewSegmentVariants({ active: viewMode === "board" })}
    >
      <KanbanSquare className="size-3.5" aria-hidden="true" />
      {labels.boardViewLabel}
    </button>
    <button
      type="button"
      aria-pressed={viewMode === "list"}
      onClick={() => onViewModeChange("list")}
      className={kanbanViewSegmentVariants({ active: viewMode === "list" })}
    >
      <LayoutList className="size-3.5" aria-hidden="true" />
      {labels.listViewLabel}
    </button>
  </fieldset>
);

export interface KanbanHeaderBarProps {
  title: string;
  subtitle?: string;
  totalCount: number;
  viewMode: KanbanViewMode;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onViewModeChange: (mode: KanbanViewMode) => void;
  onOpenCreate: () => void;
}

export const KanbanHeaderBar = (props: KanbanHeaderBarProps) => (
  <header
    data-slot="kanban-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <KanbanSquare className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {props.title}
      </h2>
      {props.subtitle && (
        <>
          <span aria-hidden="true" className="hidden text-xs text-muted-foreground @[640px]:inline">
            /
          </span>
          <span className="hidden truncate text-xs text-muted-foreground @[640px]:inline">
            {props.subtitle}
          </span>
        </>
      )}
      <span className="shrink-0 rounded-full bg-secondary/70 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.issuesCount(formatKanbanNumber(props.totalCount, props.formatValue))}
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <KanbanViewSwitcher
        viewMode={props.viewMode}
        labels={props.labels}
        onViewModeChange={props.onViewModeChange}
      />
      <button type="button" onClick={props.onOpenCreate} className={kanbanPrimaryButtonClass}>
        <Plus className="size-3.5" aria-hidden="true" />
        {props.labels.createIssue}
      </button>
    </div>
  </header>
);

const KanbanSearchField = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: KanbanBoardLabels;
  onQueryChange: (query: string) => void;
}) => (
  <div className="relative flex items-center">
    <Search
      className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
      aria-hidden="true"
    />
    <input
      type="search"
      aria-label={labels.searchLabel}
      placeholder={labels.searchPlaceholder}
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      className={`${kanbanInputClass} w-52 pl-7 pr-7`}
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onQueryChange("")}
        className={`${kanbanIconButtonClass} absolute right-0.5`}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const KanbanPriorityChips = ({
  priorityFilter,
  labels,
  onPriorityFilterChange,
}: {
  priorityFilter: KanbanPriorityFilter;
  labels: KanbanBoardLabels;
  onPriorityFilterChange: (priority: KanbanPriorityFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.priorityFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={priorityFilter === "all"}
      onClick={() => onPriorityFilterChange("all")}
      className={kanbanFilterChipVariants({ active: priorityFilter === "all" })}
    >
      {labels.priorityAll}
    </button>
    {KANBAN_PRIORITY_ORDER.map((priority) => (
      <button
        key={priority}
        type="button"
        aria-pressed={priorityFilter === priority}
        onClick={() => onPriorityFilterChange(priority)}
        className={kanbanFilterChipVariants({ active: priorityFilter === priority })}
      >
        {getKanbanPriorityLabel(priority, labels)}
      </button>
    ))}
  </fieldset>
);

export interface KanbanFilterBarProps {
  query: string;
  priorityFilter: KanbanPriorityFilter;
  sortBy: KanbanSortBy;
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onQueryChange: (query: string) => void;
  onPriorityFilterChange: (priority: KanbanPriorityFilter) => void;
  onSortByChange: (sortBy: KanbanSortBy) => void;
  onResetFilters: () => void;
}

export const KanbanFilterBar = (props: KanbanFilterBarProps) => (
  <div
    data-slot="kanban-filter-bar"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex flex-wrap items-center gap-2">
      <KanbanSearchField
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <KanbanPriorityChips
        priorityFilter={props.priorityFilter}
        labels={props.labels}
        onPriorityFilterChange={props.onPriorityFilterChange}
      />
    </div>
    <div className="flex items-center gap-2">
      <select
        aria-label={props.labels.sortLabel}
        value={props.sortBy}
        onChange={(event) => props.onSortByChange(event.target.value as KanbanSortBy)}
        className={kanbanSelectClass}
      >
        <option value="default">{props.labels.sortDefault}</option>
        <option value="priority">{props.labels.sortPriority}</option>
        <option value="dueDate">{props.labels.sortDueDate}</option>
        <option value="key">{props.labels.sortKey}</option>
      </select>
      <span className="text-[11.5px] text-muted-foreground tabular-nums">
        {props.labels.filteredSummary(
          formatKanbanNumber(props.matchedCount, props.formatValue),
          formatKanbanNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.hasActiveFilters && (
        <button type="button" onClick={props.onResetFilters} className={kanbanSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          {props.labels.resetFilters}
        </button>
      )}
    </div>
  </div>
);
