"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import {
  compactCrewTokens,
  DEFAULT_AGENT_CREW_LABELS,
  defaultCrewCost,
} from "./agent-crew.model.js";
import { CrewHeader, type CrewHeaderStats } from "./agent-crew.projects.js";
import { CrewTree } from "./agent-crew.tree.js";
import type {
  AgentCrewBaseProps,
  AgentCrewData,
  AgentCrewLabels,
  AgentCrewProps,
  CrewAgent,
} from "./agent-crew.types.js";
import { agentCrewVariants, crewMotion, crewPalette } from "./agent-crew.variants.js";

function nativeDivProps<TSource>(props: AgentCrewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    projects: _projects,
    project: _project,
    defaultProject: _defaultProject,
    onProjectChange: _onProjectChange,
    onSteer: _onSteer,
    onSelect: _onSelect,
    formatCost: _formatCost,
    formatValue: _formatValue,
    palette: _palette,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const countCrew = (root: CrewAgent): CrewHeaderStats => {
  let working = 0;
  let needs = 0;
  let total = 0;
  const visit = (agent: CrewAgent) => {
    total++;
    if (agent.status === "active") working++;
    if (agent.status === "waiting" || agent.status === "failed") needs++;
    agent.children?.forEach(visit);
  };
  visit(root);
  return { working, needs, total };
};

function useCrewProject({
  projects,
  project,
  defaultProject,
  onProjectChange,
}: Pick<AgentCrewBaseProps, "projects" | "project" | "defaultProject" | "onProjectChange">) {
  const [innerProject, setInnerProject] = useState(defaultProject ?? projects?.[0]?.id);
  const activeId = project ?? innerProject;
  const current = projects?.find((item) => item.id === activeId) ?? projects?.[0];
  const selectProject = (id: string) => {
    if (project === undefined) setInnerProject(id);
    onProjectChange?.(id);
  };
  return { current, selectProject: projects?.length ? selectProject : undefined };
}

interface CrewDataRegionProps {
  props: AgentCrewBaseProps;
  status: DataStatus;
  settled?: AgentCrewData;
  projectKey?: string;
  titleText: string;
  labels: AgentCrewLabels;
}

const CrewDataRegion = ({
  props,
  status,
  settled,
  projectKey,
  titleText,
  labels,
}: CrewDataRegionProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    {settled && (
      <CrewTree
        key={projectKey ?? settled.root.id}
        name={titleText}
        root={settled.root}
        handoffs={settled.handoffs}
        onSteer={props.onSteer}
        onSelect={props.onSelect}
        formatCost={props.formatCost ?? defaultCrewCost}
        formatValue={props.formatValue ?? compactCrewTokens}
        palette={props.palette?.length ? props.palette : crewPalette}
        labels={labels}
      />
    )}
  </DataState>
);

const resolveCrewTitle = (
  projectName: string | undefined,
  title: AgentCrewBaseProps["title"],
  fallback: string,
) => ({
  titleNode: projectName ?? title ?? fallback,
  titleText: projectName ?? (typeof title === "string" ? title : fallback),
});

export function AgentCrew<TSource = AgentCrewData>(props: AgentCrewProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_CREW_LABELS, ...props.labels }), [props.labels]);
  const { current, selectProject } = useCrewProject(props);
  const { titleNode, titleText } = resolveCrewTitle(current?.name, props.title, labels.title);
  const settled = status === "success" ? data : undefined;
  const stats = useMemo(() => (settled ? countCrew(settled.root) : null), [settled]);

  return (
    <div
      data-slot="agent-crew"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentCrewVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <CrewHeader
        projects={props.projects}
        projectId={current?.id}
        onSelectProject={selectProject}
        titleNode={titleNode}
        titleText={titleText}
        labels={labels}
        stats={stats}
      />
      <CrewDataRegion
        props={props}
        status={status}
        settled={settled}
        projectKey={current?.id}
        titleText={titleText}
        labels={labels}
      />
      <style>{crewMotion}</style>
    </div>
  );
}
