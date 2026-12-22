"use client";

/**
 * KanbanBoardScreen：按优先级与状态组织的任务看板与列表双视图工作台。
 * 支持看板/列表双视图切换、搜索、优先级筛选、排序、新建任务以及拖拽/键盘/按钮跨列移动。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_KANBAN_BOARD_LABELS,
  filterAndSortKanbanIssues,
  isKanbanBoardDataEmpty,
  mergeKanbanIssues,
  stripKanbanScreenProps,
  useKanbanControlledState,
} from "./kanban-board-screen.a-model.js";
import { KanbanCreateDialog } from "./kanban-board-screen.b-dialog.js";
import { KanbanFilterBar, KanbanHeaderBar } from "./kanban-board-screen.b-toolbar.js";
import { KanbanBoardView } from "./kanban-board-screen.c-board.js";
import { KanbanDetailStrip, KanbanListView } from "./kanban-board-screen.d-list.js";
import type {
  KanbanBoardData,
  KanbanBoardScreenProps,
  KanbanCreateIssueInput,
  KanbanIssue,
  KanbanPriorityFilter,
  KanbanSortBy,
  KanbanViewMode,
} from "./kanban-board-screen.types.js";
import { kanbanBoardRootVariants } from "./kanban-board-screen.variants.js";

const EMPTY_KANBAN_DATA: KanbanBoardData = { title: "", columns: [], issues: [] };

const useKanbanControlsState = <TSource,>(
  props: KanbanBoardScreenProps<TSource>,
  model: KanbanBoardData,
) => {
  const [viewMode, setViewMode] = useKanbanControlledState<KanbanViewMode>(
    props.viewMode,
    props.defaultViewMode ?? "board",
    props.onViewModeChange,
  );
  const [priorityFilter, setPriorityFilter] = useKanbanControlledState<KanbanPriorityFilter>(
    props.priorityFilter,
    props.defaultPriorityFilter ?? "all",
    props.onPriorityFilterChange,
  );
  const [selectedIssueId, setSelectedIssueId] = useKanbanControlledState(
    props.selectedIssueId,
    props.defaultSelectedIssueId ?? model.issues[0]?.id ?? "",
    props.onSelectIssue,
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<KanbanSortBy>("default");
  const [createTargetColumnId, setCreateTargetColumnId] = useState<string | null>(null);

  return {
    viewMode,
    setViewMode,
    priorityFilter,
    setPriorityFilter,
    selectedIssueId,
    setSelectedIssueId,
    query,
    setQuery,
    sortBy,
    setSortBy,
    createTargetColumnId,
    setCreateTargetColumnId,
  };
};

const useKanbanScreenState = <TSource,>(props: KanbanBoardScreenProps<TSource>) => {
  const adapted = useAdaptedData<KanbanBoardData, TSource>(props);
  const model = adapted ?? EMPTY_KANBAN_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_KANBAN_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useKanbanControlsState(props, model);
  const [createdIssues, setCreatedIssues] = useState<readonly KanbanIssue[]>([]);
  const [columnOverrides, setColumnOverrides] = useState<Readonly<Record<string, string>>>({});
  const [announcement, setAnnouncement] = useState("");
  const issues = useMemo(
    () => mergeKanbanIssues(model.issues, createdIssues, columnOverrides),
    [model.issues, createdIssues, columnOverrides],
  );
  const filteredIssues = useMemo(
    () =>
      filterAndSortKanbanIssues(issues, controls.priorityFilter, controls.query, controls.sortBy),
    [issues, controls.priorityFilter, controls.query, controls.sortBy],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isKanbanBoardDataEmpty(adapted)),
    controls,
    issues,
    filteredIssues,
    announcement,
    setAnnouncement,
    setCreatedIssues,
    setColumnOverrides,
  };
};

const createKanbanActions = <TSource,>(
  props: KanbanBoardScreenProps<TSource>,
  state: ReturnType<typeof useKanbanScreenState>,
) => ({
  onMoveIssue: (issueId: string, toColumnId: string) => {
    const target = state.issues.find((item) => item.id === issueId);
    if (!target || target.columnId === toColumnId) return;
    const fromColumnId = target.columnId;
    const updated: KanbanIssue = { ...target, columnId: toColumnId };
    state.setColumnOverrides((prev) => ({ ...prev, [issueId]: toColumnId }));
    const column = state.model.columns.find((col) => col.id === toColumnId);
    if (column) state.setAnnouncement(state.labels.movedAnnouncement(target.title, column.title));
    props.onMoveIssue?.({ issueId, fromColumnId, toColumnId, issue: updated });
  },
  onCreateIssue: (input: KanbanCreateIssueInput) => {
    const nextNumber = state.issues.length + 101;
    const created: KanbanIssue = {
      id: `kanban-local-${nextNumber}`,
      key: `TASK-${nextNumber}`,
      ...input,
    };
    state.setCreatedIssues((prev) => [created, ...prev]);
    state.controls.setSelectedIssueId(created.id);
    state.controls.setCreateTargetColumnId(null);
    props.onCreateIssue?.(created);
  },
  onResetFilters: () => {
    state.controls.setQuery("");
    state.controls.setPriorityFilter("all");
    state.controls.setSortBy("default");
  },
});

const KanbanWorkspaceContent = ({
  state,
  actions,
  selectedIssueId,
  formatValue,
}: {
  state: ReturnType<typeof useKanbanScreenState>;
  actions: ReturnType<typeof createKanbanActions>;
  selectedIssueId: string;
  formatValue?: (value: number) => string;
}) =>
  state.controls.viewMode === "board" ? (
    <KanbanBoardView
      columns={state.model.columns}
      issues={state.filteredIssues}
      selectedIssueId={selectedIssueId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectIssue={state.controls.setSelectedIssueId}
      onMoveIssue={actions.onMoveIssue}
      onQuickAddToColumn={(columnId) => state.controls.setCreateTargetColumnId(columnId)}
    />
  ) : (
    <KanbanListView
      columns={state.model.columns}
      issues={state.filteredIssues}
      selectedIssueId={selectedIssueId}
      sortBy={state.controls.sortBy}
      labels={state.labels}
      onSortByChange={state.controls.setSortBy}
      onSelectIssue={state.controls.setSelectedIssueId}
      onMoveIssue={actions.onMoveIssue}
    />
  );

const KanbanWorkspaceBars = ({
  state,
  onResetFilters,
  formatValue,
}: {
  state: ReturnType<typeof useKanbanScreenState>;
  onResetFilters: () => void;
  formatValue?: (value: number) => string;
}) => {
  const hasFilters = Boolean(
    state.controls.query ||
    state.controls.priorityFilter !== "all" ||
    state.controls.sortBy !== "default",
  );
  return (
    <>
      <KanbanHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        totalCount={state.issues.length}
        viewMode={state.controls.viewMode}
        labels={state.labels}
        formatValue={formatValue}
        onViewModeChange={state.controls.setViewMode}
        onOpenCreate={() =>
          state.controls.setCreateTargetColumnId(state.model.columns[0]?.id ?? "")
        }
      />
      <KanbanFilterBar
        query={state.controls.query}
        priorityFilter={state.controls.priorityFilter}
        sortBy={state.controls.sortBy}
        matchedCount={state.filteredIssues.length}
        totalCount={state.issues.length}
        hasActiveFilters={hasFilters}
        labels={state.labels}
        formatValue={formatValue}
        onQueryChange={state.controls.setQuery}
        onPriorityFilterChange={state.controls.setPriorityFilter}
        onSortByChange={state.controls.setSortBy}
        onResetFilters={onResetFilters}
      />
    </>
  );
};

const KanbanScreenWorkspace = (props: {
  state: ReturnType<typeof useKanbanScreenState>;
  actions: ReturnType<typeof createKanbanActions>;
  formatValue?: (value: number) => string;
}) => {
  const { state, actions, formatValue } = props;
  const selectedIssue =
    state.issues.find((item) => item.id === state.controls.selectedIssueId) ??
    state.filteredIssues[0];
  const selectedColumn = state.model.columns.find((col) => col.id === selectedIssue?.columnId);

  return (
    <>
      <KanbanWorkspaceBars
        state={state}
        onResetFilters={actions.onResetFilters}
        formatValue={formatValue}
      />
      <KanbanWorkspaceContent
        state={state}
        actions={actions}
        selectedIssueId={selectedIssue?.id ?? ""}
        formatValue={formatValue}
      />
      <KanbanDetailStrip issue={selectedIssue} column={selectedColumn} labels={state.labels} />
      <output aria-live="polite" className="sr-only">
        {state.announcement}
      </output>
      <KanbanCreateDialog
        open={state.controls.createTargetColumnId !== null}
        columns={state.model.columns}
        defaultColumnId={state.controls.createTargetColumnId ?? ""}
        labels={state.labels}
        onClose={() => state.controls.setCreateTargetColumnId(null)}
        onSubmit={actions.onCreateIssue}
      />
    </>
  );
};

const wrapKanbanShell = <TSource,>(props: KanbanBoardScreenProps<TSource>, content: ReactNode) =>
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

export const KanbanBoardScreen = <TSource = KanbanBoardData,>(
  props: KanbanBoardScreenProps<TSource>,
) => {
  const state = useKanbanScreenState(props);
  const actions = createKanbanActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripKanbanScreenProps(props)}
      data-slot="kanban-board-screen"
      data-view={state.controls.viewMode}
      className={cn(
        kanbanBoardRootVariants({ embedded: isEmbedded }),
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
        <KanbanScreenWorkspace state={state} actions={actions} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  return wrapKanbanShell(props, content);
};
