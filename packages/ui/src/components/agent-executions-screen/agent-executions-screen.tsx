"use client";

/**
 * AgentExecutionsScreen：多智能体共享时间轴瀑布流运行台。
 * 左侧/主体在同一共享时间轴上以瀑布流横条呈现团队全部智能体运行记录（含耗时、状态色、子阶段区间、待审批标记），
 * 支持状态筛选与搜索；点击任意运行条在右侧详情抽屉查看执行上下文并执行批准、重试或追踪关注。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  collectInitialFollowedIds,
  computeTimelineSpanMs,
  countExecutionStatuses,
  DEFAULT_AGENT_EXECUTIONS_SCREEN_LABELS,
  filterExecutionRuns,
  isAgentExecutionsScreenEmpty,
  stripAgentExecutionsScreenProps,
  useExecutionsControlledState,
} from "./agent-executions-screen.a-model.js";
import { ExecutionsToolbar } from "./agent-executions-screen.b-toolbar.js";
import { ExecutionsWaterfallPane } from "./agent-executions-screen.c-waterfall.js";
import { ExecutionsDetailDrawer } from "./agent-executions-screen.e-drawer.js";
import type {
  AgentExecutionRun,
  AgentExecutionsScreenData,
  AgentExecutionsScreenProps,
  AgentExecutionStatusFilter,
} from "./agent-executions-screen.types.js";
import { agentExecutionsRootVariants } from "./agent-executions-screen.variants.js";

const EMPTY_EXECUTIONS_DATA: AgentExecutionsScreenData = { title: "", runs: [] };

const useExecutionsDerived = (
  model: AgentExecutionsScreenData,
  statusFilter: AgentExecutionStatusFilter,
  searchQuery: string,
  selectedRunId: string,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
) => {
  const statusCounts = useMemo(
    () => countExecutionStatuses(model.runs, searchQuery, approvedIds, retriedIds),
    [model.runs, searchQuery, approvedIds, retriedIds],
  );
  const visibleRuns = useMemo(
    () => filterExecutionRuns(model.runs, statusFilter, searchQuery, approvedIds, retriedIds),
    [model.runs, statusFilter, searchQuery, approvedIds, retriedIds],
  );
  const totalTimelineMs = useMemo(
    () => computeTimelineSpanMs(model.runs, model.totalTimelineMs),
    [model.runs, model.totalTimelineMs],
  );
  const selectedRun = model.runs.find((run) => run.id === selectedRunId);
  return { statusCounts, visibleRuns, totalTimelineMs, selectedRun };
};

const useExecutionsControls = <TSource,>(
  props: AgentExecutionsScreenProps<TSource>,
  model: AgentExecutionsScreenData,
) => {
  const [statusFilter, setStatusFilter] = useExecutionsControlledState<AgentExecutionStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useExecutionsControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedRunId, setSelectedRunId] = useExecutionsControlledState<string>(
    props.selectedRunId,
    props.defaultSelectedRunId ?? model.runs[0]?.id ?? "",
  );
  const [followedIds, setFollowedIds] = useExecutionsControlledState<readonly string[]>(
    props.followedRunIds,
    props.defaultFollowedRunIds ?? collectInitialFollowedIds(model.runs),
  );
  const [approvedIds, setApprovedIds] = useState<readonly string[]>([]);
  const [retriedIds, setRetriedIds] = useState<readonly string[]>([]);
  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedRunId,
    setSelectedRunId,
    followedIds,
    setFollowedIds,
    approvedIds,
    setApprovedIds,
    retriedIds,
    setRetriedIds,
  };
};

const useAgentExecutionsState = <TSource,>(props: AgentExecutionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentExecutionsScreenData, TSource>(props);
  const model = adapted ?? EMPTY_EXECUTIONS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_EXECUTIONS_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useExecutionsControls(props, model);
  const derived = useExecutionsDerived(
    model,
    controls.statusFilter,
    controls.searchQuery,
    controls.selectedRunId,
    controls.approvedIds,
    controls.retriedIds,
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentExecutionsScreenEmpty(adapted)),
    ...controls,
    ...derived,
  };
};

type ExecutionsState = ReturnType<typeof useAgentExecutionsState>;

const toggleRunListId = (
  list: readonly string[],
  id: string,
  active: boolean,
): readonly string[] =>
  active ? (list.includes(id) ? list : [...list, id]) : list.filter((entry) => entry !== id);

interface ExecutionsPaneCallbacks {
  onSelectRun?: (run: AgentExecutionRun) => void;
  onApproveRun?: (run: AgentExecutionRun) => void;
  onRetryRun?: (run: AgentExecutionRun) => void;
  onFollowRun?: (run: AgentExecutionRun, following: boolean) => void;
}

const ExecutionsSelectedDrawer = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & Omit<ExecutionsPaneCallbacks, "onSelectRun">,
) => {
  const { state, uid } = props;
  const run = state.selectedRun;
  if (!run) return null;
  return (
    <ExecutionsDetailDrawer
      regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
      run={run}
      isApproved={state.approvedIds.includes(run.id)}
      isRetried={state.retriedIds.includes(run.id)}
      isFollowed={state.followedIds.includes(run.id)}
      labels={state.labels}
      formatValue={props.formatValue}
      onApprove={(target) => {
        state.setApprovedIds((prev) => toggleRunListId(prev, target.id, true));
        props.onApproveRun?.(target);
      }}
      onRetry={(target) => {
        state.setRetriedIds((prev) => toggleRunListId(prev, target.id, true));
        props.onRetryRun?.(target);
      }}
      onToggleFollow={(target, next) => {
        state.setFollowedIds(toggleRunListId(state.followedIds, target.id, next));
        props.onFollowRun?.(target, next);
      }}
      onClose={() => state.setSelectedRunId("")}
    />
  );
};

const ExecutionsSplitPane = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & ExecutionsPaneCallbacks,
) => {
  const { state, uid } = props;
  const splitClass = state.selectedRun ? "@[900px]:grid-cols-[minmax(0,1fr)_360px]" : "";
  return (
    <div className={cn("grid min-h-0 flex-1 grid-cols-1", splitClass)}>
      <ExecutionsWaterfallPane
        regionLabel={`${state.labels.waterfallRegionLabel} (${uid})`}
        runs={state.visibleRuns}
        totalTimelineMs={state.totalTimelineMs}
        selectedRunId={state.selectedRunId}
        approvedIds={state.approvedIds}
        retriedIds={state.retriedIds}
        followedIds={state.followedIds}
        labels={state.labels}
        formatValue={props.formatValue}
        onSelectRun={(run) => {
          state.setSelectedRunId(run.id);
          props.onSelectRun?.(run);
        }}
      />
      <ExecutionsSelectedDrawer
        uid={uid}
        state={state}
        formatValue={props.formatValue}
        onApproveRun={props.onApproveRun}
        onRetryRun={props.onRetryRun}
        onFollowRun={props.onFollowRun}
      />
    </div>
  );
};

const ExecutionsWorkspace = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & ExecutionsPaneCallbacks,
) => (
  <>
    <ExecutionsToolbar
      regionLabel={`${props.state.labels.toolbarRegionLabel} (${props.uid})`}
      title={props.state.model.title}
      subtitle={props.state.model.subtitle}
      timeWindowLabel={props.state.model.timeWindowLabel}
      visibleCount={props.state.visibleRuns.length}
      totalCount={props.state.model.runs.length}
      pendingApprovalCount={props.state.statusCounts.awaiting_approval}
      statusFilter={props.state.statusFilter}
      statusCounts={props.state.statusCounts}
      searchQuery={props.state.searchQuery}
      labels={props.state.labels}
      formatValue={props.formatValue}
      onStatusFilterChange={props.state.setStatusFilter}
      onSearchChange={props.state.setSearchQuery}
    />
    <ExecutionsSplitPane {...props} />
  </>
);

const wrapExecutionsShell = <TSource,>(
  props: AgentExecutionsScreenProps<TSource>,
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

export const AgentExecutionsScreen = <TSource = AgentExecutionsScreenData,>(
  props: AgentExecutionsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentExecutionsState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentExecutionsScreenProps(props)}
      data-slot="agent-executions-screen"
      className={cn(
        agentExecutionsRootVariants({ embedded: isEmbedded }),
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
        className="min-h-full flex-1"
      >
        <ExecutionsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectRun={props.onSelectRun}
          onApproveRun={props.onApproveRun}
          onRetryRun={props.onRetryRun}
          onFollowRun={props.onFollowRun}
        />
      </DataState>
    </div>
  );

  return wrapExecutionsShell(props, content);
};
