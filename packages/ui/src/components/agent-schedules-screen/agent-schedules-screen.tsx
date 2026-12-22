"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  createScheduleFromDraft,
  DEFAULT_AGENT_SCHEDULES_LABELS,
  filterSchedulesByStatus,
  isAgentSchedulesDataEmpty,
  mergeScheduleTimelineRuns,
  resolveScheduleDisplayStatus,
  resolveScheduleEnabled,
  stripAgentSchedulesProps,
  useAgentSchedulesControlledState,
} from "./agent-schedules-screen.a-model.js";
import { AgentSchedulesHeader } from "./agent-schedules-screen.b-header.js";
import { AgentSchedulesTimeline } from "./agent-schedules-screen.c-timeline.js";
import { AgentSchedulesList } from "./agent-schedules-screen.d-list.js";
import { AgentSchedulesCreateDialog } from "./agent-schedules-screen.e-dialog.js";
import type {
  AgentScheduleDraft,
  AgentScheduleItem,
  AgentScheduleStatusFilter,
  AgentSchedulesScreenData,
  AgentSchedulesScreenLabels,
  AgentSchedulesScreenProps,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesRootVariants,
  agentSchedulesScrollClass,
} from "./agent-schedules-screen.variants.js";

const EMPTY_AGENT_SCHEDULES_DATA: AgentSchedulesScreenData = {
  timeline: { currentTimeLabel: "00:00", currentPositionPercent: 50, hours: [], runs: [] },
  schedules: [],
};

const useAgentSchedulesMutations = <TSource,>(
  props: AgentSchedulesScreenProps<TSource>,
  labels: AgentSchedulesScreenLabels,
) => {
  const [localEnabledMap, setLocalEnabledMap] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const [triggeredIds, setTriggeredIds] = useState<readonly string[]>([]);
  const [createdSchedules, setCreatedSchedules] = useState<readonly AgentScheduleItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleToggle = useCallback(
    (schedule: AgentScheduleItem, nextEnabled: boolean) => {
      if (props.enabledMap === undefined) {
        setLocalEnabledMap((prev) => ({ ...prev, [schedule.id]: nextEnabled }));
      }
      props.onToggleSchedule?.(schedule, nextEnabled);
    },
    [props],
  );
  const handleRunNow = useCallback(
    (schedule: AgentScheduleItem) => {
      setTriggeredIds((prev) => (prev.includes(schedule.id) ? prev : [...prev, schedule.id]));
      props.onRunNow?.(schedule);
    },
    [props],
  );
  const handleCreate = useCallback(
    (draft: AgentScheduleDraft) => {
      const next = createScheduleFromDraft(
        draft,
        createdSchedules.length + 1,
        labels.createdNextRunLabel,
      );
      setCreatedSchedules((prev) => [next, ...prev]);
      props.onCreateSchedule?.(draft);
    },
    [createdSchedules.length, labels.createdNextRunLabel, props],
  );

  return {
    localEnabledMap,
    triggeredIds,
    createdSchedules,
    dialogOpen,
    setDialogOpen,
    handleToggle,
    handleRunNow,
    handleCreate,
  };
};

const useAgentSchedulesDerived = (
  model: AgentSchedulesScreenData,
  createdSchedules: readonly AgentScheduleItem[],
  statusFilter: AgentScheduleStatusFilter,
  triggeredIds: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  const allSchedules = useMemo(
    () => [...createdSchedules, ...model.schedules],
    [createdSchedules, model.schedules],
  );
  const visibleSchedules = useMemo(
    () =>
      filterSchedulesByStatus(allSchedules, statusFilter, controlledEnabledMap, localEnabledMap),
    [allSchedules, controlledEnabledMap, localEnabledMap, statusFilter],
  );
  const enabledCount = useMemo(
    () =>
      allSchedules.filter((item) =>
        resolveScheduleEnabled(item, controlledEnabledMap, localEnabledMap),
      ).length,
    [allSchedules, controlledEnabledMap, localEnabledMap],
  );
  const runningCount = useMemo(
    () =>
      allSchedules.filter((item) => {
        const enabled = resolveScheduleEnabled(item, controlledEnabledMap, localEnabledMap);
        return resolveScheduleDisplayStatus(item, enabled, triggeredIds) === "running";
      }).length,
    [allSchedules, controlledEnabledMap, localEnabledMap, triggeredIds],
  );
  const timelineRuns = useMemo(() => {
    const triggered = allSchedules.filter((item) => triggeredIds.includes(item.id));
    return mergeScheduleTimelineRuns(
      model.timeline.runs,
      triggered,
      model.timeline.currentTimeLabel,
      model.timeline.currentPositionPercent,
    );
  }, [allSchedules, model.timeline, triggeredIds]);

  return { allSchedules, visibleSchedules, enabledCount, runningCount, timelineRuns };
};

const useAgentSchedulesState = <TSource,>(props: AgentSchedulesScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentSchedulesScreenData, TSource>(props);
  const model = useMemo<AgentSchedulesScreenData>(
    () => adapted ?? EMPTY_AGENT_SCHEDULES_DATA,
    [adapted],
  );
  const labels = useMemo<AgentSchedulesScreenLabels>(
    () => ({ ...DEFAULT_AGENT_SCHEDULES_LABELS, ...props.labels }),
    [props.labels],
  );
  const [statusFilter, setStatusFilter] = useAgentSchedulesControlledState(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [selectedScheduleId, setSelectedScheduleId] = useAgentSchedulesControlledState<
    string | null
  >(props.selectedScheduleId, props.defaultSelectedScheduleId ?? null);
  const mutations = useAgentSchedulesMutations(props, labels);
  const derived = useAgentSchedulesDerived(
    model,
    mutations.createdSchedules,
    statusFilter,
    mutations.triggeredIds,
    props.enabledMap,
    mutations.localEnabledMap,
  );

  const selectScheduleById = useCallback(
    (scheduleId: string) => {
      const nextId = selectedScheduleId === scheduleId ? null : scheduleId;
      setSelectedScheduleId(nextId);
      const found = nextId
        ? (derived.allSchedules.find((item) => item.id === nextId) ?? null)
        : null;
      props.onSelectSchedule?.(found);
    },
    [derived.allSchedules, props, selectedScheduleId, setSelectedScheduleId],
  );

  return {
    model,
    labels,
    statusFilter,
    setStatusFilter,
    selectedScheduleId,
    selectScheduleById,
    ...derived,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentSchedulesDataEmpty(adapted)),
  };
};

interface AgentSchedulesBodyProps<TSource> {
  state: ReturnType<typeof useAgentSchedulesState<TSource>>;
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}

const AgentSchedulesMainContent = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentSchedulesScrollClass}
  >
    <AgentSchedulesTimeline
      timeline={state.model.timeline}
      runs={state.timelineRuns}
      selectedScheduleId={state.selectedScheduleId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectScheduleId={state.selectScheduleById}
    />
    <AgentSchedulesList
      schedules={state.visibleSchedules}
      selectedScheduleId={state.selectedScheduleId}
      statusFilter={state.statusFilter}
      controlledEnabledMap={controlledEnabledMap}
      localEnabledMap={state.localEnabledMap}
      triggeredIds={state.triggeredIds}
      labels={state.labels}
      formatValue={formatValue}
      onStatusFilterChange={state.setStatusFilter}
      onSelectSchedule={(item) => state.selectScheduleById(item.id)}
      onRunNow={state.handleRunNow}
      onToggleSchedule={state.handleToggle}
    />
  </div>
);

const AgentSchedulesBody = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentSchedulesHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      enabledCount={state.enabledCount}
      totalCount={state.allSchedules.length}
      runningCount={state.runningCount}
      labels={state.labels}
      formatValue={formatValue}
      onOpenCreateDialog={() => state.setDialogOpen(true)}
    />
    <AgentSchedulesMainContent
      state={state}
      controlledEnabledMap={controlledEnabledMap}
      formatValue={formatValue}
    />
    <AgentSchedulesCreateDialog
      open={state.dialogOpen}
      labels={state.labels}
      onClose={() => state.setDialogOpen(false)}
      onSubmit={state.handleCreate}
    />
  </div>
);

export const AgentSchedulesScreen = <TSource = AgentSchedulesScreenData,>(
  props: AgentSchedulesScreenProps<TSource>,
) => {
  const state = useAgentSchedulesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentSchedulesProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-schedules-screen"
      className={cn(agentSchedulesRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentSchedulesBody
          state={state}
          controlledEnabledMap={props.enabledMap}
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
