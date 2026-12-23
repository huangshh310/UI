"use client";

/**
 * AgentTasksScreen：以任务为中心的沉静任务清单页。
 * 按项目分组呈现任务列表，每行展示简洁 SVG 环形进度与自然语言状态描述；支持搜索与按状态筛选，
 * 点击任意任务行展开右侧过程抽屉查看迄今发生的步骤记录与已生成产物列表。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  countTaskStatuses,
  DEFAULT_AGENT_TASKS_LABELS,
  groupFilteredTasksByProject,
  isAgentTasksDataEmpty,
  stripAgentTasksProps,
  useTasksControlledState,
} from "./agent-tasks-screen.a-model.js";
import { TasksToolbar } from "./agent-tasks-screen.b-toolbar.js";
import { TasksListPane } from "./agent-tasks-screen.c-list.js";
import { TasksProcessDrawer } from "./agent-tasks-screen.d-drawer.js";
import type {
  AgentTaskArtifact,
  AgentTaskItem,
  AgentTasksScreenData,
  AgentTasksScreenProps,
  AgentTaskStatusFilter,
} from "./agent-tasks-screen.types.js";
import { agentTasksRootVariants } from "./agent-tasks-screen.variants.js";

const EMPTY_TASKS_DATA: AgentTasksScreenData = { title: "", projects: [], tasks: [] };

const useTasksControls = <TSource,>(props: AgentTasksScreenProps<TSource>) => {
  const [statusFilter, setStatusFilter] = useTasksControlledState<AgentTaskStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useTasksControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useTasksControlledState<string | null>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? null,
    props.onSelectedTaskIdChange,
  );
  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedTaskId,
    setSelectedTaskId,
  };
};

const useAgentTasksState = <TSource,>(props: AgentTasksScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentTasksScreenData, TSource>(props);
  const model = adapted ?? EMPTY_TASKS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TASKS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useTasksControls(props);

  const statusCounts = useMemo(
    () => countTaskStatuses(model.tasks, model.projects, controls.searchQuery),
    [model.tasks, model.projects, controls.searchQuery],
  );
  const groups = useMemo(
    () =>
      groupFilteredTasksByProject(
        model.tasks,
        model.projects,
        controls.statusFilter,
        controls.searchQuery,
        labels.fallbackProjectName,
      ),
    [
      model.tasks,
      model.projects,
      controls.statusFilter,
      controls.searchQuery,
      labels.fallbackProjectName,
    ],
  );
  const selectedTask = controls.selectedTaskId
    ? (model.tasks.find((item) => item.id === controls.selectedTaskId) ?? null)
    : null;
  const selectedProjectName = selectedTask
    ? (model.projects.find((p) => p.id === selectedTask.projectId)?.name ??
      labels.fallbackProjectName)
    : "";

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentTasksDataEmpty(adapted)),
    ...controls,
    selectedTask,
    selectedProjectName,
    statusCounts,
    groups,
  };
};

type AgentTasksState = ReturnType<typeof useAgentTasksState>;

interface TasksWorkspaceProps {
  uid: string;
  state: AgentTasksState;
  formatValue?: (value: number) => string;
  onSelectTask?: (task: AgentTaskItem) => void;
  onOpenArtifact?: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
}

const TasksWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onOpenArtifact,
}: TasksWorkspaceProps) => (
  <>
    <TasksToolbar
      regionLabel={`${state.labels.toolbarRegionLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      searchQuery={state.searchQuery}
      statusFilter={state.statusFilter}
      statusCounts={state.statusCounts}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onStatusFilterChange={state.setStatusFilter}
    />
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[880px]:flex-row">
      <TasksListPane
        regionLabel={`${state.labels.listRegionLabel} (${uid})`}
        groups={state.groups}
        selectedTaskId={state.selectedTaskId}
        labels={state.labels}
        formatValue={formatValue}
        onSelectTask={(task) => {
          state.setSelectedTaskId(task.id);
          onSelectTask?.(task);
        }}
      />
      {state.selectedTask && (
        <TasksProcessDrawer
          task={state.selectedTask}
          projectName={state.selectedProjectName}
          labels={state.labels}
          formatValue={formatValue}
          onOpenArtifact={(artifact, task) => onOpenArtifact?.(artifact, task)}
          onClose={() => state.setSelectedTaskId(null)}
        />
      )}
    </div>
  </>
);

const wrapAgentTasksShell = <TSource,>(
  props: AgentTasksScreenProps<TSource>,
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

export const AgentTasksScreen = <TSource = AgentTasksScreenData,>(
  props: AgentTasksScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentTasksState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentTasksProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-tasks-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentTasksRootVariants({ inShell }), !inShell && props.className)}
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
        <TasksWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
          onOpenArtifact={props.onOpenArtifact}
        />
      </DataState>
    </div>
  );

  return wrapAgentTasksShell(props, domProps, screenNode);
};
