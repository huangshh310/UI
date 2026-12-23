"use client";

/**
 * AgentsRoadmapScreen：多智能体未来数周逐日路线图工作台。
 * 顶部提供状态筛选与智能体筛选器，主体按日排列甘特轨道呈现任务排期、逾期标识与依赖阻塞，
 * 点击任意任务条展开右侧/底部详情摘要并支持解除阻塞/批准放行操作。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  countRoadmapStatuses,
  DEFAULT_AGENTS_ROADMAP_SCREEN_LABELS,
  filterRoadmapTasks,
  isAgentsRoadmapScreenEmpty,
  stripAgentsRoadmapScreenProps,
  useRoadmapControlledState,
} from "./agents-roadmap-screen.a-model.js";
import { RoadmapToolbar } from "./agents-roadmap-screen.b-toolbar.js";
import { RoadmapTimeline } from "./agents-roadmap-screen.c-timeline.js";
import { RoadmapDetailPanel } from "./agents-roadmap-screen.d-detail.js";
import type {
  AgentsRoadmapScreenData,
  AgentsRoadmapScreenProps,
  AgentsRoadmapStatusFilter,
  AgentsRoadmapTask,
} from "./agents-roadmap-screen.types.js";
import { agentsRoadmapRootVariants } from "./agents-roadmap-screen.variants.js";

const EMPTY_ROADMAP_DATA: AgentsRoadmapScreenData = {
  title: "",
  days: [],
  agents: [],
  tasks: [],
};

const useRoadmapDerived = (
  model: AgentsRoadmapScreenData,
  statusFilter: AgentsRoadmapStatusFilter,
  agentFilter: string,
  selectedTaskId: string,
) => {
  const agentsById = useMemo(
    () => new Map(model.agents.map((agent) => [agent.id, agent])),
    [model.agents],
  );
  const statusCounts = useMemo(
    () => countRoadmapStatuses(model.tasks, agentFilter),
    [model.tasks, agentFilter],
  );
  const visibleTasks = useMemo(
    () => filterRoadmapTasks(model.tasks, statusFilter, agentFilter),
    [model.tasks, statusFilter, agentFilter],
  );
  const selectedTask = model.tasks.find((task) => task.id === selectedTaskId);
  return { agentsById, statusCounts, visibleTasks, selectedTask };
};

const useAgentsRoadmapState = <TSource,>(props: AgentsRoadmapScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentsRoadmapScreenData, TSource>(props);
  const model = adapted ?? EMPTY_ROADMAP_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_ROADMAP_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const [statusFilter, setStatusFilter] = useRoadmapControlledState<AgentsRoadmapStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [agentFilter, setAgentFilter] = useRoadmapControlledState<string>(
    props.agentFilter,
    props.defaultAgentFilter ?? "all",
    props.onAgentFilterChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useRoadmapControlledState<string>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? "",
  );
  const [unblockedIds, setUnblockedIds] = useState<readonly string[]>([]);
  const derived = useRoadmapDerived(model, statusFilter, agentFilter, selectedTaskId);

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentsRoadmapScreenEmpty(adapted)),
    statusFilter,
    setStatusFilter,
    agentFilter,
    setAgentFilter,
    selectedTaskId,
    setSelectedTaskId,
    unblockedIds,
    setUnblockedIds,
    ...derived,
  };
};

type RoadmapState = ReturnType<typeof useAgentsRoadmapState>;

const RoadmapMainSplit = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onUnblockTask,
}: {
  uid: string;
  state: RoadmapState;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentsRoadmapTask) => void;
  onUnblockTask: (task: AgentsRoadmapTask) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.selectedTask ? "@[900px]:grid-cols-[minmax(0,1fr)_332px]" : "",
    )}
  >
    <RoadmapTimeline
      regionLabel={`${state.labels.timelineRegionLabel} (${uid})`}
      days={state.model.days}
      agentsById={state.agentsById}
      tasks={state.visibleTasks}
      selectedTaskId={state.selectedTaskId}
      unblockedIds={state.unblockedIds}
      labels={state.labels}
      formatValue={formatValue}
      onSelectTask={onSelectTask}
    />
    {state.selectedTask && (
      <RoadmapDetailPanel
        regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
        task={state.selectedTask}
        agent={state.agentsById.get(state.selectedTask.agentId)}
        days={state.model.days}
        isUnblocked={state.unblockedIds.includes(state.selectedTask.id)}
        labels={state.labels}
        formatValue={formatValue}
        onUnblock={onUnblockTask}
        onClose={() => state.setSelectedTaskId("")}
      />
    )}
  </div>
);

const RoadmapWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onUnblockTask,
}: {
  uid: string;
  state: RoadmapState;
  formatValue?: (value: number) => string;
  onSelectTask?: (task: AgentsRoadmapTask) => void;
  onUnblockTask?: (task: AgentsRoadmapTask) => void;
}) => (
  <>
    <RoadmapToolbar
      regionLabel={`${state.labels.filterRegionLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      horizonLabel={state.model.horizonLabel}
      visibleCount={state.visibleTasks.length}
      totalCount={state.model.tasks.length}
      statusFilter={state.statusFilter}
      statusCounts={state.statusCounts}
      agentFilter={state.agentFilter}
      agents={state.model.agents}
      labels={state.labels}
      formatValue={formatValue}
      onStatusFilterChange={state.setStatusFilter}
      onAgentFilterChange={state.setAgentFilter}
    />
    <RoadmapMainSplit
      uid={uid}
      state={state}
      formatValue={formatValue}
      onSelectTask={(task) => {
        state.setSelectedTaskId(task.id);
        onSelectTask?.(task);
      }}
      onUnblockTask={(task) => {
        state.setUnblockedIds((prev) => (prev.includes(task.id) ? prev : [...prev, task.id]));
        onUnblockTask?.(task);
      }}
    />
  </>
);

const wrapRoadmapShell = <TSource,>(
  props: AgentsRoadmapScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentsRoadmapScreen = <TSource = AgentsRoadmapScreenData,>(
  props: AgentsRoadmapScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentsRoadmapState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentsRoadmapScreenProps(props)}
      data-slot="agents-roadmap-screen"
      className={cn(
        agentsRoadmapRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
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
        <RoadmapWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
          onUnblockTask={props.onUnblockTask}
        />
      </DataState>
    </div>
  );

  return wrapRoadmapShell(props, content);
};
