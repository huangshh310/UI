"use client";

/**
 * AgentsRoadmapScreen 顶部标题栏、状态筛选胶囊与智能体筛选下拉框。
 */
import { Calendar, Users } from "lucide-react";
import { useId } from "react";
import {
  formatRoadmapNumber,
  getRoadmapStatusLabel,
  ROADMAP_STATUS_FILTERS,
} from "./agents-roadmap-screen.a-model.js";
import type {
  AgentsRoadmapAgent,
  AgentsRoadmapScreenLabels,
  AgentsRoadmapStatusFilter,
} from "./agents-roadmap-screen.types.js";
import { agentsRoadmapFilterPillVariants } from "./agents-roadmap-screen.variants.js";

export interface RoadmapToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  horizonLabel?: string;
  visibleCount: number;
  totalCount: number;
  statusFilter: AgentsRoadmapStatusFilter;
  statusCounts: Readonly<Record<AgentsRoadmapStatusFilter, number>>;
  agentFilter: string;
  agents: readonly AgentsRoadmapAgent[];
  labels: AgentsRoadmapScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentsRoadmapStatusFilter) => void;
  onAgentFilterChange: (next: string) => void;
}

const RoadmapTitleRow = ({
  title,
  subtitle,
  horizonLabel,
  visibleCount,
  totalCount,
  labels,
  formatValue,
}: Pick<
  RoadmapToolbarProps,
  "title" | "subtitle" | "horizonLabel" | "visibleCount" | "totalCount" | "labels" | "formatValue"
>) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Calendar className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{title}</h2>
          {horizonLabel && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {horizonLabel}
            </span>
          )}
        </div>
        {subtitle && <p className="m-0 truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
    <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-[11px] font-medium text-foreground tabular-nums">
      {labels.tasksSummary(
        formatRoadmapNumber(visibleCount, formatValue),
        formatRoadmapNumber(totalCount, formatValue),
      )}
    </span>
  </div>
);

const RoadmapStatusPills = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: Pick<
  RoadmapToolbarProps,
  "statusFilter" | "statusCounts" | "labels" | "formatValue" | "onStatusFilterChange"
>) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {ROADMAP_STATUS_FILTERS.map((status) => {
      const active = statusFilter === status;
      return (
        <button
          key={status}
          type="button"
          aria-pressed={active}
          onClick={() => onStatusFilterChange(status)}
          className={agentsRoadmapFilterPillVariants({ active })}
        >
          <span>{getRoadmapStatusLabel(status, labels)}</span>
          <span className="font-mono text-[10px] tabular-nums">
            {formatRoadmapNumber(statusCounts[status], formatValue)}
          </span>
        </button>
      );
    })}
  </div>
);

const RoadmapAgentSelect = ({
  agentFilter,
  agents,
  labels,
  onAgentFilterChange,
}: Pick<RoadmapToolbarProps, "agentFilter" | "agents" | "labels" | "onAgentFilterChange">) => {
  const selectId = useId();
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"
      >
        <Users className="size-3.5" aria-hidden="true" />
        <span>{labels.agentFilterLabel}</span>
      </label>
      <select
        id={selectId}
        value={agentFilter}
        onChange={(event) => onAgentFilterChange(event.target.value)}
        className="box-border h-8 cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <option value="all">{labels.allAgentsOption}</option>
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.name} · {agent.role}
          </option>
        ))}
      </select>
    </div>
  );
};

export const RoadmapToolbar = (props: RoadmapToolbarProps) => (
  <header
    data-slot="agents-roadmap-header"
    className="flex shrink-0 flex-col gap-3 border-b border-border bg-card px-4 py-3"
  >
    <RoadmapTitleRow
      title={props.title}
      subtitle={props.subtitle}
      horizonLabel={props.horizonLabel}
      visibleCount={props.visibleCount}
      totalCount={props.totalCount}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <section
      aria-label={props.regionLabel}
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <RoadmapStatusPills
        statusFilter={props.statusFilter}
        statusCounts={props.statusCounts}
        labels={props.labels}
        formatValue={props.formatValue}
        onStatusFilterChange={props.onStatusFilterChange}
      />
      <RoadmapAgentSelect
        agentFilter={props.agentFilter}
        agents={props.agents}
        labels={props.labels}
        onAgentFilterChange={props.onAgentFilterChange}
      />
    </section>
  </header>
);
