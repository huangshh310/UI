"use client";

/**
 * AgentInboxBoardScreen：后台智能体任务三列看板页。
 * 固定三列「需要你处理」「运行中」「已完成」，支持搜索与智能体筛选，
 * 点击任意任务卡片在右侧展开详情审阅面板并执行批准、重试与打开产物操作。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  countInboxColumns,
  DEFAULT_AGENT_INBOX_BOARD_LABELS,
  filterInboxTasks,
  isAgentInboxBoardDataEmpty,
  resolveInboxAgentOptions,
  resolveInboxEffectiveTasks,
  stripAgentInboxBoardProps,
  useInboxControlledState,
  type InboxTaskOverride,
} from "./agent-inbox-board-screen.a-model.js";
import { InboxFilterToolbar, InboxHeaderBar } from "./agent-inbox-board-screen.b-toolbar.js";
import { InboxColumnsBoard } from "./agent-inbox-board-screen.c-board.js";
import { InboxReviewDrawer } from "./agent-inbox-board-screen.d-drawer.js";
import type {
  AgentInboxBoardData,
  AgentInboxBoardScreenProps,
  AgentInboxBoardTask,
} from "./agent-inbox-board-screen.types.js";
import { agentInboxBoardRootVariants } from "./agent-inbox-board-screen.variants.js";

const EMPTY_INBOX_BOARD_DATA: AgentInboxBoardData = {
  title: "",
  tasks: [],
};

const useInboxFilterControls = <TSource,>(props: AgentInboxBoardScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useInboxControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [agentFilter, setAgentFilter] = useInboxControlledState(
    props.agentFilter,
    props.defaultAgentFilter ?? "all",
    props.onAgentFilterChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useInboxControlledState<string | null>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? null,
    props.onSelectTask,
  );
  const [overrides, setOverrides] = useState<Record<string, InboxTaskOverride>>({});
  return {
    searchQuery,
    setSearchQuery,
    agentFilter,
    setAgentFilter,
    selectedTaskId,
    setSelectedTaskId,
    overrides,
    setOverrides,
  };
};

const useInboxBoardState = <TSource,>(props: AgentInboxBoardScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInboxBoardData, TSource>(props);
  const model = adapted ?? EMPTY_INBOX_BOARD_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_INBOX_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useInboxFilterControls(props);
  const effectiveTasks = useMemo(
    () => resolveInboxEffectiveTasks(model.tasks, controls.overrides),
    [model.tasks, controls.overrides],
  );
  const filteredTasks = useMemo(
    () => filterInboxTasks(effectiveTasks, controls.searchQuery, controls.agentFilter),
    [effectiveTasks, controls.searchQuery, controls.agentFilter],
  );
  const counts = useMemo(() => countInboxColumns(effectiveTasks), [effectiveTasks]);
  const agents = useMemo(() => resolveInboxAgentOptions(model), [model]);
  const selectedTask = useMemo(
    () => effectiveTasks.find((task) => task.id === controls.selectedTaskId),
    [effectiveTasks, controls.selectedTaskId],
  );

  return {
    ...controls,
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentInboxBoardDataEmpty(adapted)),
    effectiveTasks,
    filteredTasks,
    counts,
    agents,
    selectedTask,
  };
};

interface InboxBoardWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useInboxBoardState>;
  formatValue?: (value: number) => string;
  onApproveTask?: (task: AgentInboxBoardTask) => void;
  onRetryTask?: (task: AgentInboxBoardTask) => void;
  onOpenTask?: (task: AgentInboxBoardTask) => void;
}

const InboxBoardMainArea = (props: InboxBoardWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleApprove = (task: AgentInboxBoardTask) => {
    state.setOverrides((prev) => ({
      ...prev,
      [task.id]: { column: "done", actionState: "approved" },
    }));
    props.onApproveTask?.(task);
  };
  const handleRetry = (task: AgentInboxBoardTask) => {
    state.setOverrides((prev) => ({
      ...prev,
      [task.id]: { column: "running", actionState: "retried" },
    }));
    props.onRetryTask?.(task);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
      <InboxColumnsBoard
        regionLabel={`${state.labels.boardRegionLabel} (${uid})`}
        tasks={state.filteredTasks}
        selectedTaskId={state.selectedTaskId}
        overrides={state.overrides}
        labels={state.labels}
        formatValue={formatValue}
        onSelectTask={state.setSelectedTaskId}
      />
      {state.selectedTask && (
        <InboxReviewDrawer
          regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
          task={state.selectedTask}
          override={
            Object.hasOwn(state.overrides, state.selectedTask.id)
              ? state.overrides[state.selectedTask.id]
              : undefined
          }
          labels={state.labels}
          formatValue={formatValue}
          onClose={() => state.setSelectedTaskId(null)}
          onApproveTask={handleApprove}
          onRetryTask={handleRetry}
          onOpenTask={(task) => props.onOpenTask?.(task)}
        />
      )}
    </div>
  );
};

const InboxBoardWorkspace = (props: InboxBoardWorkspaceProps) => {
  const { state, formatValue } = props;
  const hasActiveFilters = state.searchQuery.trim().length > 0 || state.agentFilter !== "all";
  return (
    <>
      <InboxHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        counts={state.counts}
        labels={state.labels}
        formatValue={formatValue}
      />
      <InboxFilterToolbar
        query={state.searchQuery}
        agentFilter={state.agentFilter}
        agents={state.agents}
        matchedCount={state.filteredTasks.length}
        totalCount={state.effectiveTasks.length}
        hasActiveFilters={hasActiveFilters}
        labels={state.labels}
        formatValue={formatValue}
        onQueryChange={state.setSearchQuery}
        onAgentFilterChange={state.setAgentFilter}
        onResetFilters={() => {
          state.setSearchQuery("");
          state.setAgentFilter("all");
        }}
      />
      <InboxBoardMainArea {...props} />
    </>
  );
};

const wrapInboxShell = <TSource,>(
  props: AgentInboxBoardScreenProps<TSource>,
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

export const AgentInboxBoardScreen = <TSource = AgentInboxBoardData,>(
  props: AgentInboxBoardScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useInboxBoardState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentInboxBoardProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-inbox-board-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentInboxBoardRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-full flex-1 flex-col"
      >
        <InboxBoardWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveTask={props.onApproveTask}
          onRetryTask={props.onRetryTask}
          onOpenTask={props.onOpenTask}
        />
      </DataState>
    </div>
  );

  return wrapInboxShell(props, domProps, screenNode);
};
