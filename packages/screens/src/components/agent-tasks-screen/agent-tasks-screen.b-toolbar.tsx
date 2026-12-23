"use client";

/**
 * AgentTasksScreen 顶部沉静工具栏：页面标题、任务搜索与按状态筛选胶囊。
 */
import { ListChecks, Search } from "lucide-react";
import { useId } from "react";
import {
  AGENT_TASK_STATUS_FILTERS,
  formatTasksNumber,
  getTaskStatusLabel,
} from "./agent-tasks-screen.a-model.js";
import type { AgentTasksScreenLabels, AgentTaskStatusFilter } from "./agent-tasks-screen.types.js";
import { agentTasksFilterPillVariants, tasksInputClass } from "./agent-tasks-screen.variants.js";

export interface TasksToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  searchQuery: string;
  statusFilter: AgentTaskStatusFilter;
  statusCounts: Readonly<Record<AgentTaskStatusFilter, number>>;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (filter: AgentTaskStatusFilter) => void;
}

const TasksSearchField = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentTasksScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="relative flex w-56 max-w-full items-center">
      <label htmlFor={inputId} className="sr-only">
        {labels.searchInputLabel}
      </label>
      <Search
        className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        value={searchQuery}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className={tasksInputClass}
      />
    </div>
  );
};

const TasksFilterGroup = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: {
  statusFilter: AgentTaskStatusFilter;
  statusCounts: Readonly<Record<AgentTaskStatusFilter, number>>;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (filter: AgentTaskStatusFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    {AGENT_TASK_STATUS_FILTERS.map((option) => {
      const active = statusFilter === option;
      const label = option === "all" ? labels.filterAll : getTaskStatusLabel(option, labels);
      return (
        <button
          key={option}
          type="button"
          data-slot="agent-tasks-filter"
          data-filter={option}
          aria-pressed={active}
          onClick={() => onStatusFilterChange(option)}
          className={agentTasksFilterPillVariants({ active })}
        >
          <span>{label}</span>
          <span className="font-mono text-[10px] tabular-nums">
            {formatTasksNumber(statusCounts[option], formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export const TasksToolbar = (props: TasksToolbarProps) => (
  <header
    aria-label={props.regionLabel}
    data-slot="agent-tasks-toolbar"
    className="flex shrink-0 flex-col bg-card"
  >
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <ListChecks className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.subtitle && (
          <>
            <span
              aria-hidden="true"
              className="hidden text-xs text-muted-foreground @[640px]:inline"
            >
              /
            </span>
            <p className="m-0 hidden truncate text-xs text-muted-foreground @[640px]:block">
              {props.subtitle}
            </p>
          </>
        )}
      </div>
      <TasksSearchField
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </div>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <TasksFilterGroup
        statusFilter={props.statusFilter}
        statusCounts={props.statusCounts}
        labels={props.labels}
        formatValue={props.formatValue}
        onStatusFilterChange={props.onStatusFilterChange}
      />
    </div>
  </header>
);
