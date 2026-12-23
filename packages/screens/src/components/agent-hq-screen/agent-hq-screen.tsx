"use client";

/**
 * AgentHqScreen：全局智能体指挥中心实时看板。
 * 三栏联动矩阵依次呈现运行中智能体卡片、关联项目与近期产出及待签批交付；
 * 悬停或键盘聚焦智能体卡片时联动高亮跨列关联路径，点击打开右侧详情抽屉查看日志并支持直接签批交付。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  collectAgentDeliverables,
  collectAgentProjects,
  computeHqLinkage,
  computeHqOverviewMetrics,
  DEFAULT_AGENT_HQ_LABELS,
  isAgentHqDataEmpty,
  sortHqDeliverables,
  stripAgentHqProps,
  useHqControlledState,
} from "./agent-hq-screen.a-model.js";
import { HqHeaderBar } from "./agent-hq-screen.b-header.js";
import { HqAgentsColumn, HqProjectsColumn } from "./agent-hq-screen.c-columns.js";
import { HqDeliverablesColumn } from "./agent-hq-screen.d-deliverables.js";
import { HqAgentDrawer } from "./agent-hq-screen.e-drawer.js";
import type {
  AgentHqAgent,
  AgentHqDeliverable,
  AgentHqScreenData,
  AgentHqScreenProps,
} from "./agent-hq-screen.types.js";
import { agentHqRootVariants } from "./agent-hq-screen.variants.js";

const EMPTY_HQ_DATA: AgentHqScreenData = {
  title: "",
  agents: [],
  projects: [],
  deliverables: [],
};

const filterHqModel = (model: AgentHqScreenData, rawQuery: string): AgentHqScreenData => {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return model;
  return {
    ...model,
    agents: model.agents.filter((a) =>
      `${a.name} ${a.role} ${a.currentActivity}`.toLowerCase().includes(q),
    ),
    projects: model.projects.filter((p) =>
      `${p.name} ${p.summary} ${p.stage}`.toLowerCase().includes(q),
    ),
    deliverables: model.deliverables.filter((d) =>
      `${d.title} ${d.summary} ${d.typeLabel}`.toLowerCase().includes(q),
    ),
  };
};

const useHqSelections = <TSource,>(props: AgentHqScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useHqControlledState<string | null>(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? null,
    props.onSelectedAgentIdChange,
  );
  const [highlightedAgentId, setHighlightedAgentId] = useHqControlledState<string | null>(
    props.highlightedAgentId,
    props.defaultHighlightedAgentId ?? null,
    props.onHighlightAgentChange,
  );
  const [signedOffIds, setSignedOffIds] = useHqControlledState<readonly string[]>(
    props.signedOffIds,
    props.defaultSignedOffIds ?? [],
  );
  return {
    searchQuery,
    setSearchQuery,
    selectedAgentId,
    setSelectedAgentId,
    highlightedAgentId,
    setHighlightedAgentId,
    signedOffIds,
    setSignedOffIds,
  };
};

const useAgentHqState = <TSource,>(props: AgentHqScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentHqScreenData, TSource>(props);
  const model = adapted ?? EMPTY_HQ_DATA;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_HQ_LABELS, ...props.labels }), [props.labels]);
  const sel = useHqSelections(props);
  const filtered = useMemo(() => filterHqModel(model, sel.searchQuery), [model, sel.searchQuery]);
  const activeLinkAgentId = sel.highlightedAgentId ?? sel.selectedAgentId;
  const linkage = useMemo(
    () => computeHqLinkage(model, activeLinkAgentId),
    [model, activeLinkAgentId],
  );
  const metrics = useMemo(
    () => computeHqOverviewMetrics(model, sel.signedOffIds),
    [model, sel.signedOffIds],
  );
  const sortedDeliverables = useMemo(
    () => sortHqDeliverables(filtered.deliverables, sel.signedOffIds),
    [filtered.deliverables, sel.signedOffIds],
  );
  const selectedAgent = sel.selectedAgentId
    ? (model.agents.find((item) => item.id === sel.selectedAgentId) ?? null)
    : null;

  return {
    ...sel,
    model,
    filtered,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentHqDataEmpty(adapted)),
    selectedAgent,
    linkage,
    metrics,
    sortedDeliverables,
  };
};

type AgentHqState = ReturnType<typeof useAgentHqState>;

const HqMatrixGrid = ({
  uid,
  state,
  agentNameById,
  projectNameById,
  formatValue,
  onSelectAgent,
  onSignOff,
}: {
  uid: string;
  state: AgentHqState;
  agentNameById: ReadonlyMap<string, string>;
  projectNameById: ReadonlyMap<string, string>;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentHqAgent) => void;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden bg-background bg-[radial-gradient(var(--ui-border)_1px,transparent_1px)] [background-size:16px_16px] @[680px]:grid-cols-3">
    <HqAgentsColumn
      regionLabel={`${state.labels.agentsRegionLabel} (${uid})`}
      agents={state.filtered.agents}
      selectedAgentId={state.selectedAgentId}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
      onHighlightAgent={state.setHighlightedAgentId}
      onSelectAgent={onSelectAgent}
    />
    <HqProjectsColumn
      regionLabel={`${state.labels.projectsRegionLabel} (${uid})`}
      projects={state.filtered.projects}
      agentNameById={agentNameById}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
    />
    <HqDeliverablesColumn
      regionLabel={`${state.labels.deliverablesRegionLabel} (${uid})`}
      deliverables={state.sortedDeliverables}
      agentNameById={agentNameById}
      projectNameById={projectNameById}
      signedOffIds={state.signedOffIds}
      linkage={state.linkage}
      labels={state.labels}
      formatValue={formatValue}
      onSignOff={onSignOff}
    />
  </div>
);

interface HqWorkspaceProps {
  uid: string;
  state: AgentHqState;
  formatValue?: (value: number) => string;
  onSelectAgent?: (agent: AgentHqAgent) => void;
  onSignOff?: (deliverable: AgentHqDeliverable) => void;
}

const HqWorkspaceDrawer = ({
  state,
  onSignOff,
}: {
  state: AgentHqState;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => {
  if (!state.selectedAgent) return null;
  return (
    <HqAgentDrawer
      agent={state.selectedAgent}
      projects={collectAgentProjects(state.selectedAgent, state.model.projects)}
      deliverables={collectAgentDeliverables(state.selectedAgent, state.model.deliverables)}
      signedOffIds={state.signedOffIds}
      labels={state.labels}
      onSignOff={onSignOff}
      onClose={() => state.setSelectedAgentId(null)}
    />
  );
};

const HqWorkspace = ({ uid, state, formatValue, onSelectAgent, onSignOff }: HqWorkspaceProps) => {
  const agentNameById = useMemo(
    () => new Map(state.model.agents.map((item) => [item.id, item.name])),
    [state.model.agents],
  );
  const projectNameById = useMemo(
    () => new Map(state.model.projects.map((item) => [item.id, item.name])),
    [state.model.projects],
  );
  const handleSelectAgent = (agent: AgentHqAgent) => {
    state.setSelectedAgentId(agent.id);
    onSelectAgent?.(agent);
  };
  const handleSignOff = (deliverable: AgentHqDeliverable) => {
    if (!state.signedOffIds.includes(deliverable.id)) {
      state.setSignedOffIds([...state.signedOffIds, deliverable.id]);
    }
    onSignOff?.(deliverable);
  };

  return (
    <>
      <HqHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        runningAgents={state.metrics.runningAgents}
        projectCount={state.metrics.projectCount}
        pendingSignOffs={state.metrics.pendingSignOffs}
        searchQuery={state.searchQuery}
        onSearchQueryChange={state.setSearchQuery}
        linkage={state.linkage}
        labels={state.labels}
        formatValue={formatValue}
      />
      <HqMatrixGrid
        uid={uid}
        state={state}
        agentNameById={agentNameById}
        projectNameById={projectNameById}
        formatValue={formatValue}
        onSelectAgent={handleSelectAgent}
        onSignOff={handleSignOff}
      />
      <HqWorkspaceDrawer state={state} onSignOff={handleSignOff} />
    </>
  );
};

const wrapAgentHqShell = <TSource,>(
  props: AgentHqScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentHqScreen = <TSource = AgentHqScreenData,>(props: AgentHqScreenProps<TSource>) => {
  const uid = useId();
  const state = useAgentHqState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentHqProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-hq-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentHqRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <HqWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectAgent={props.onSelectAgent}
          onSignOff={props.onSignOff}
        />
      </DataState>
    </div>
  );

  return wrapAgentHqShell(props, domProps, screenNode);
};
