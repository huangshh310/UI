"use client";

/**
 * AgentExecutionsScreen 顶部标题摘要、待审批计数、状态筛选胶囊与运行搜索输入框。
 */
import { Activity, Search, ShieldAlert, X } from "lucide-react";
import { useId } from "react";
import {
  EXECUTION_STATUS_FILTERS,
  formatExecutionNumber,
  getExecutionStatusLabel,
} from "./agent-executions-screen.a-model.js";
import type {
  AgentExecutionsScreenLabels,
  AgentExecutionStatusFilter,
} from "./agent-executions-screen.types.js";
import { agentExecutionsFilterPillVariants } from "./agent-executions-screen.variants.js";

export interface ExecutionsToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  timeWindowLabel?: string;
  visibleCount: number;
  totalCount: number;
  pendingApprovalCount: number;
  statusFilter: AgentExecutionStatusFilter;
  statusCounts: Readonly<Record<AgentExecutionStatusFilter, number>>;
  searchQuery: string;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentExecutionStatusFilter) => void;
  onSearchChange: (query: string) => void;
}

const ExecutionsHeaderSummary = (
  props: Pick<
    ExecutionsToolbarProps,
    | "title"
    | "subtitle"
    | "timeWindowLabel"
    | "visibleCount"
    | "totalCount"
    | "pendingApprovalCount"
    | "labels"
    | "formatValue"
  >,
) => (
  <div className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Activity className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
      </div>
      {props.timeWindowLabel && (
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {props.timeWindowLabel}
        </span>
      )}
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[860px]:inline">
          {props.subtitle}
        </p>
      )}
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      {props.pendingApprovalCount > 0 && (
        <span className="inline-flex h-6 items-center gap-1 rounded-[5px] bg-warning/15 px-2 text-[11px] font-medium text-warning">
          <ShieldAlert className="size-3" aria-hidden="true" />
          {props.labels.pendingApprovalsSummary(
            formatExecutionNumber(props.pendingApprovalCount, props.formatValue),
          )}
        </span>
      )}
      <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        {props.labels.runsSummary(
          formatExecutionNumber(props.visibleCount, props.formatValue),
          formatExecutionNumber(props.totalCount, props.formatValue),
        )}
      </span>
    </div>
  </div>
);

const ExecutionsStatusPills = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: Pick<
  ExecutionsToolbarProps,
  "statusFilter" | "statusCounts" | "labels" | "formatValue" | "onStatusFilterChange"
>) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {EXECUTION_STATUS_FILTERS.map((status) => {
      const active = statusFilter === status;
      return (
        <button
          key={status}
          type="button"
          aria-pressed={active}
          onClick={() => onStatusFilterChange(status)}
          className={agentExecutionsFilterPillVariants({ active })}
        >
          <span>{getExecutionStatusLabel(status, labels)}</span>
          <span className="font-mono text-[10px] tabular-nums">
            {formatExecutionNumber(statusCounts[status], formatValue)}
          </span>
        </button>
      );
    })}
  </div>
);

const ExecutionsSearchInput = ({
  searchQuery,
  labels,
  onSearchChange,
}: Pick<ExecutionsToolbarProps, "searchQuery" | "labels" | "onSearchChange">) => {
  const searchId = useId();
  return (
    <div className="relative flex min-w-[210px] items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        aria-label={labels.searchAriaLabel}
        value={searchQuery}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className="box-border h-7 w-full rounded-md border-0 bg-card pr-7 pl-8 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]"
      />
      {searchQuery && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onSearchChange("")}
          className="absolute right-1 inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export const ExecutionsToolbar = (props: ExecutionsToolbarProps) => (
  <header data-slot="agent-executions-header" className="flex shrink-0 flex-col bg-card">
    <ExecutionsHeaderSummary
      title={props.title}
      subtitle={props.subtitle}
      timeWindowLabel={props.timeWindowLabel}
      visibleCount={props.visibleCount}
      totalCount={props.totalCount}
      pendingApprovalCount={props.pendingApprovalCount}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <section
      aria-label={props.regionLabel}
      className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <ExecutionsStatusPills
        statusFilter={props.statusFilter}
        statusCounts={props.statusCounts}
        labels={props.labels}
        formatValue={props.formatValue}
        onStatusFilterChange={props.onStatusFilterChange}
      />
      <ExecutionsSearchInput
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </section>
  </header>
);
