"use client";

import { useCallback, useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  createScheduleFromDraft,
  DEFAULT_AGENT_SCHEDULES_LABELS,
  filterSchedulesByStatus,
  isAgentSchedulesDataEmpty,
  mergeScheduleTimelineRuns,
  resolveScheduleDisplayStatus,
  resolveScheduleEnabled,
  useAgentSchedulesControlledState,
} from "./agent-schedules-screen.a-model.js";
import type {
  AgentScheduleDraft,
  AgentScheduleItem,
  AgentScheduleStatusFilter,
  AgentSchedulesScreenData,
  AgentSchedulesScreenLabels,
  AgentSchedulesScreenProps,
} from "./agent-schedules-screen.types.js";

const EMPTY_AGENT_SCHEDULES_DATA: AgentSchedulesScreenData = {
  timeline: { currentTimeLabel: "00:00", currentPositionPercent: 50, hours: [], runs: [] },
  schedules: [],
};

const countScheduleStats = (
  allSchedules: readonly AgentScheduleItem[],
  triggeredIds: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  let enabledCount = 0;
  let runningCount = 0;
  for (const item of allSchedules) {
    const enabled = resolveScheduleEnabled(item, controlledEnabledMap, localEnabledMap);
    if (enabled) enabledCount += 1;
    if (resolveScheduleDisplayStatus(item, enabled, triggeredIds) === "running") {
      runningCount += 1;
    }
  }
  return { enabledCount, runningCount };
};

const useAgentSchedulesMutations = <TSource>(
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
  selectedScheduleId: string | null,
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
  const stats = useMemo(
    () => countScheduleStats(allSchedules, triggeredIds, controlledEnabledMap, localEnabledMap),
    [allSchedules, controlledEnabledMap, localEnabledMap, triggeredIds],
  );
  const selectedSchedule = useMemo(
    () =>
      selectedScheduleId
        ? (allSchedules.find((item) => item.id === selectedScheduleId) ?? null)
        : null,
    [allSchedules, selectedScheduleId],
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

  return { allSchedules, visibleSchedules, ...stats, selectedSchedule, timelineRuns };
};

const useAgentSchedulesControls = <TSource>(props: AgentSchedulesScreenProps<TSource>) => {
  const [statusFilter, setStatusFilter] = useAgentSchedulesControlledState(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [selectedScheduleId, setSelectedScheduleId] = useAgentSchedulesControlledState<
    string | null
  >(props.selectedScheduleId, props.defaultSelectedScheduleId ?? null);
  return { statusFilter, setStatusFilter, selectedScheduleId, setSelectedScheduleId };
};

export const useAgentSchedulesState = <TSource>(props: AgentSchedulesScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentSchedulesScreenData, TSource>(props);
  const model = useMemo<AgentSchedulesScreenData>(
    () => adapted ?? EMPTY_AGENT_SCHEDULES_DATA,
    [adapted],
  );
  const labels = useMemo<AgentSchedulesScreenLabels>(
    () => ({ ...DEFAULT_AGENT_SCHEDULES_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentSchedulesControls(props);
  const mutations = useAgentSchedulesMutations(props, labels);
  const derived = useAgentSchedulesDerived(
    model,
    mutations.createdSchedules,
    controls.statusFilter,
    controls.selectedScheduleId,
    mutations.triggeredIds,
    props.enabledMap,
    mutations.localEnabledMap,
  );
  const selectScheduleById = useCallback(
    (scheduleId: string | null) => {
      const nextId = scheduleId && controls.selectedScheduleId !== scheduleId ? scheduleId : null;
      controls.setSelectedScheduleId(nextId);
      const found = nextId
        ? (derived.allSchedules.find((item) => item.id === nextId) ?? null)
        : null;
      props.onSelectSchedule?.(found);
    },
    [controls, derived.allSchedules, props],
  );
  return {
    model,
    labels,
    ...controls,
    selectScheduleById,
    ...derived,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentSchedulesDataEmpty(adapted)),
  };
};
