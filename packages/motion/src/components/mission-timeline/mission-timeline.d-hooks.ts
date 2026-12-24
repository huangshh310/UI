import { resolveDataStatus, useAdaptedData, type DataStatus } from "@matt-ui/ui/data-state";
import { useEffect, useMemo, useState, type ComponentProps } from "react";
import type { LaneTask } from "../agent-lanes/index.js";
import {
  applyTimelineAction,
  buildInboxItems,
  computeTimelineCounts,
  DEFAULT_MISSION_TIMELINE_LABELS,
  filterTimelineData,
  type FilteredTimelineView,
  type MissionTimelineAction,
  type MissionTimelineCounts,
  type TimelineInboxItem,
} from "./mission-timeline.a-model.js";
import type {
  MissionTimelineData,
  MissionTimelineFilter,
  MissionTimelineLabels,
  MissionTimelineProps,
} from "./mission-timeline.types.js";

const DEFAULT_SPAN_MS = 30 * 60_000;

export function pickMissionSectionAttrs(
  props: MissionTimelineProps<unknown>,
): Omit<ComponentProps<"section">, "children" | "title"> {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    label: _lb,
    span: _sp,
    now: _nw,
    live: _lv,
    filter: _fl,
    defaultFilter: _df,
    onFilterChange: _ofc,
    onApprove: _oa,
    onReject: _or,
    onRetryTask: _ort,
    onOpenTask: _oot,
    labels: _lbs,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

interface MutationState {
  source: MissionTimelineData;
  data: MissionTimelineData;
}

export interface MissionTimelineState {
  status: DataStatus;
  labels: MissionTimelineLabels;
  filter: MissionTimelineFilter;
  setFilter: (next: MissionTimelineFilter) => void;
  counts: MissionTimelineCounts;
  workingData: MissionTimelineData | undefined;
  filtered: FilteredTimelineView;
  inboxItems: TimelineInboxItem[];
  span: number;
  clockNow: number;
  hoveredAgentId: string | null;
  setHoveredAgentId: (agentId: string | null) => void;
  onApprove: (task: LaneTask) => void;
  onReject: (task: LaneTask) => void;
  onRetryTask: (task: LaneTask) => void;
}

function useLiveTimelineClock(
  pinnedNow: number | undefined,
  dataNow: number | undefined,
  live: boolean | undefined,
): number {
  const [mountNow] = useState(() => Date.now());
  const [tickSeconds, setTickSeconds] = useState(0);
  const shouldTick = live ?? pinnedNow === undefined;

  useEffect(() => {
    if (!shouldTick) return;
    const timer = window.setInterval(() => {
      setTickSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [shouldTick]);

  const baseNow = pinnedNow ?? dataNow ?? mountNow;
  return shouldTick ? baseNow + tickSeconds * 1000 : baseNow;
}

function useTimelineFilterControl(
  controlled: MissionTimelineFilter | undefined,
  defaultFilter: MissionTimelineFilter | undefined,
  onChange: ((next: MissionTimelineFilter) => void) | undefined,
) {
  const [innerFilter, setInnerFilter] = useState<MissionTimelineFilter>(defaultFilter ?? "all");
  const filter = controlled ?? innerFilter;
  const setFilter = (next: MissionTimelineFilter) => {
    if (controlled === undefined) setInnerFilter(next);
    onChange?.(next);
  };
  return { filter, setFilter };
}

function useTimelineWorkingData(adapted: MissionTimelineData | undefined) {
  const [mutation, setMutation] = useState<MutationState | null>(null);
  const workingData =
    adapted === undefined
      ? undefined
      : mutation && mutation.source === adapted
        ? mutation.data
        : adapted;
  const applyAction = (task: LaneTask, action: MissionTimelineAction, now: number) => {
    if (!adapted || !workingData) return;
    setMutation({ source: adapted, data: applyTimelineAction(workingData, task.id, action, now) });
  };
  return { workingData, applyAction };
}

function useTimelineDerived(
  workingData: MissionTimelineData | undefined,
  filter: MissionTimelineFilter,
  labelOverrides: Partial<MissionTimelineLabels> | undefined,
) {
  const labels = useMemo(
    () => ({ ...DEFAULT_MISSION_TIMELINE_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const counts = useMemo(() => computeTimelineCounts(workingData), [workingData]);
  const filtered = useMemo(() => filterTimelineData(workingData, filter), [workingData, filter]);
  const inboxItems = useMemo(
    () => buildInboxItems(filtered.agents, filtered.tasks),
    [filtered.agents, filtered.tasks],
  );
  return { labels, counts, filtered, inboxItems };
}

export function useMissionTimelineState<TSource>(
  props: MissionTimelineProps<TSource>,
): MissionTimelineState {
  const adapted = useAdaptedData<MissionTimelineData, TSource>(props);
  const { workingData, applyAction } = useTimelineWorkingData(adapted);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  const { filter, setFilter } = useTimelineFilterControl(
    props.filter,
    props.defaultFilter,
    props.onFilterChange,
  );
  const clockNow = useLiveTimelineClock(props.now, workingData?.now, props.live);
  const derived = useTimelineDerived(workingData, filter, props.labels);
  const status = resolveDataStatus(props.status, !workingData || workingData.agents.length === 0);
  const span = Math.max(1, props.span ?? workingData?.span ?? DEFAULT_SPAN_MS);

  return {
    status,
    ...derived,
    filter,
    setFilter,
    workingData,
    span,
    clockNow,
    hoveredAgentId,
    setHoveredAgentId,
    onApprove: (task) => {
      applyAction(task, "approve", clockNow);
      props.onApprove?.(task);
    },
    onReject: (task) => {
      applyAction(task, "reject", clockNow);
      props.onReject?.(task);
    },
    onRetryTask: (task) => {
      applyAction(task, "retry", clockNow);
      props.onRetryTask?.(task);
    },
  };
}
