"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  buildAgentActivityAppFacets,
  DEFAULT_AGENT_ACTIVITY_LABELS,
  filterAndGroupAgentActivities,
  isAgentActivityDataEmpty,
  isAgentActivityScreenEntryUndone,
  stripAgentActivityProps,
  useAgentActivityControlledState,
} from "./agent-activity-screen.a-model.js";
import { AgentActivityHeader } from "./agent-activity-screen.b-header.js";
import { AgentActivityTimeline } from "./agent-activity-screen.c-timeline.js";
import type {
  AgentActivityApprovalFilter,
  AgentActivityScreenEntry,
  AgentActivityScreenData,
  AgentActivityScreenLabels,
  AgentActivityScreenProps,
} from "./agent-activity-screen.types.js";
import {
  agentActivityRootVariants,
  agentActivityScrollClass,
} from "./agent-activity-screen.variants.js";

const EMPTY_AGENT_ACTIVITY_DATA: AgentActivityScreenData = {
  entries: [],
};

const summarizeActivityCounts = (
  entries: readonly AgentActivityScreenEntry[],
  controlledUndoneIds?: readonly string[],
  localUndoneIds?: readonly string[],
) => {
  let undoableCount = 0;
  let undoneCount = 0;
  for (const entry of entries) {
    if (isAgentActivityScreenEntryUndone(entry, controlledUndoneIds, localUndoneIds)) {
      undoneCount += 1;
    } else if (entry.canUndo) {
      undoableCount += 1;
    }
  }
  return { undoableCount, undoneCount };
};

const useAgentActivityFilters = <TSource,>(props: AgentActivityScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useAgentActivityControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedAppId, setSelectedAppId] = useAgentActivityControlledState<string>(
    props.selectedAppId,
    props.defaultSelectedAppId ?? "all",
    props.onAppFilterChange,
  );
  const [selectedApprovalMode, setSelectedApprovalMode] =
    useAgentActivityControlledState<AgentActivityApprovalFilter>(
      props.selectedApprovalMode,
      props.defaultSelectedApprovalMode ?? "all",
      props.onApprovalModeChange,
    );
  return {
    searchQuery,
    setSearchQuery,
    selectedAppId,
    setSelectedAppId,
    selectedApprovalMode,
    setSelectedApprovalMode,
  };
};

const useAgentActivityState = <TSource,>(props: AgentActivityScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentActivityScreenData, TSource>(props);
  const model = useMemo<AgentActivityScreenData>(
    () => adapted ?? EMPTY_AGENT_ACTIVITY_DATA,
    [adapted],
  );
  const labels = useMemo<AgentActivityScreenLabels>(
    () => ({ ...DEFAULT_AGENT_ACTIVITY_LABELS, ...props.labels }),
    [props.labels],
  );
  const filters = useAgentActivityFilters(props);
  const [localUndoneIds, setLocalUndoneIds] = useState<readonly string[]>([]);

  const handleUndoActivity = useCallback(
    (entry: AgentActivityScreenEntry) => {
      if (props.undoneIds === undefined) {
        setLocalUndoneIds((prev) => (prev.includes(entry.id) ? prev : [...prev, entry.id]));
      }
      props.onUndoActivity?.(entry);
    },
    [props],
  );

  const appFacets = useMemo(() => buildAgentActivityAppFacets(model.entries), [model.entries]);
  const counts = useMemo(
    () => summarizeActivityCounts(model.entries, props.undoneIds, localUndoneIds),
    [localUndoneIds, model.entries, props.undoneIds],
  );
  const groups = useMemo(
    () =>
      filterAndGroupAgentActivities(
        model.entries,
        filters.selectedAppId,
        filters.selectedApprovalMode,
        filters.searchQuery,
      ),
    [filters.searchQuery, filters.selectedAppId, filters.selectedApprovalMode, model.entries],
  );

  return {
    model,
    labels,
    ...filters,
    localUndoneIds,
    handleUndoActivity,
    appFacets,
    counts,
    groups,
    resolvedStatus: resolveDataStatus(props.status, isAgentActivityDataEmpty(adapted)),
  };
};

const AgentActivityBody = <TSource,>({
  state,
  controlledUndoneIds,
  formatValue,
}: {
  state: ReturnType<typeof useAgentActivityState<TSource>>;
  controlledUndoneIds?: readonly string[];
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentActivityHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      totalCount={state.model.entries.length}
      undoableCount={state.counts.undoableCount}
      undoneCount={state.counts.undoneCount}
      appFacets={state.appFacets}
      searchQuery={state.searchQuery}
      selectedAppId={state.selectedAppId}
      selectedApprovalMode={state.selectedApprovalMode}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onAppFilterChange={state.setSelectedAppId}
      onApprovalModeChange={state.setSelectedApprovalMode}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentActivityScrollClass}
    >
      <AgentActivityTimeline
        groups={state.groups}
        controlledUndoneIds={controlledUndoneIds}
        localUndoneIds={state.localUndoneIds}
        labels={state.labels}
        formatValue={formatValue}
        onUndoActivity={state.handleUndoActivity}
      />
    </div>
  </div>
);

export const AgentActivityScreen = <TSource = AgentActivityScreenData,>(
  props: AgentActivityScreenProps<TSource>,
) => {
  const state = useAgentActivityState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentActivityProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-activity-screen"
      className={cn(agentActivityRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentActivityBody
          state={state}
          controlledUndoneIds={props.undoneIds}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
