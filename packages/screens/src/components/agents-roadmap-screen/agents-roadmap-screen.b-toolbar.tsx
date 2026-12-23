"use client";

/**
 * AgentsRoadmapScreen 单行紧凑顶栏：标题周期标识、状态分组标签与负责智能体筛选器。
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
import {
  agentsRoadmapFilterPillVariants,
  roadmapHeaderClass,
  roadmapSelectClass,
} from "./agents-roadmap-screen.variants.js";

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

const RoadmapStatusTabs = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: Pick<
  RoadmapToolbarProps,
  "statusFilter" | "statusCounts" | "labels" | "formatValue" | "onStatusFilterChange"
>) => (
  <div className="inline-flex h-7 flex-wrap items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5">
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
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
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
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground"
      >
        <Users className="size-3.5" aria-hidden="true" />
        <span className="sr-only @[1060px]:not-sr-only">{labels.agentFilterLabel}</span>
      </label>
      <select
        id={selectId}
        value={agentFilter}
        onChange={(event) => onAgentFilterChange(event.target.value)}
        className={roadmapSelectClass}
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
  <header data-slot="agents-roadmap-header" className={roadmapHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{props.title}</h2>
        {props.horizonLabel && (
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
            {props.horizonLabel}
          </span>
        )}
      </div>
      <section aria-label={props.regionLabel} className="flex flex-wrap items-center gap-2">
        <RoadmapStatusTabs
          statusFilter={props.statusFilter}
          statusCounts={props.statusCounts}
          labels={props.labels}
          formatValue={props.formatValue}
          onStatusFilterChange={props.onStatusFilterChange}
        />
      </section>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <RoadmapAgentSelect
        agentFilter={props.agentFilter}
        agents={props.agents}
        labels={props.labels}
        onAgentFilterChange={props.onAgentFilterChange}
      />
      <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/70 px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
        {props.labels.tasksSummary(
          formatRoadmapNumber(props.visibleCount, props.formatValue),
          formatRoadmapNumber(props.totalCount, props.formatValue),
        )}
      </span>
    </div>
  </header>
);
