"use client";

import { DataState } from "@matt-ui/ui/data-state";
import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, type KeyboardEvent } from "react";
import { AgentLanes, type LaneTask } from "../agent-lanes/index.js";
import type { MissionTimelineCounts } from "./mission-timeline.a-model.js";
import { TimelineRecapStrip } from "./mission-timeline.b-recap.js";
import { TimelineNeedsInbox } from "./mission-timeline.c-inbox.js";
import {
  pickMissionSectionAttrs,
  useMissionTimelineState,
  type MissionTimelineState,
} from "./mission-timeline.d-hooks.js";
import type {
  MissionTimelineData,
  MissionTimelineFilter,
  MissionTimelineLabels,
  MissionTimelineProps,
  MissionTimelineSurface,
} from "./mission-timeline.types.js";
import {
  mtFilterGroupClass,
  mtFilterPillClass,
  mtFilterThumbClass,
  mtLanesClass,
  mtMainGridClass,
  mtRootClass,
} from "./mission-timeline.variants.js";

const FILTER_ORDER: readonly MissionTimelineFilter[] = ["all", "running", "waiting", "failed"];
const FILTER_SPRING = { type: "spring", stiffness: 460, damping: 34, mass: 0.65 } as const;

const resolveNextFilterIndex = (key: string, currentIndex: number): number | null => {
  const total = FILTER_ORDER.length;
  if (key === "ArrowRight") return (currentIndex + 1) % total;
  if (key === "ArrowLeft") return (currentIndex - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

interface FilterPillButtonProps {
  filterKey: MissionTimelineFilter;
  label: string;
  count: number;
  active: boolean;
  surface: MissionTimelineSurface;
  groupId: string;
  reduced: boolean | null;
  registerRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function FilterPillButton({
  filterKey,
  label,
  count,
  active,
  surface,
  groupId,
  reduced,
  registerRef,
  onSelect,
  onKeyDown,
}: FilterPillButtonProps) {
  return (
    <button
      ref={registerRef}
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      data-slot="mission-timeline-filter"
      data-filter={filterKey}
      data-state={active ? "active" : "inactive"}
      className={mtFilterPillClass(active)}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      {active ? (
        <motion.span
          layoutId={`mt-filter-thumb-${groupId}`}
          transition={reduced ? { duration: 0 } : FILTER_SPRING}
          className={mtFilterThumbClass(surface)}
        />
      ) : null}
      <span className="relative z-10">{label}</span>
      <span className="relative z-10 text-[11px] tabular-nums opacity-75">{count}</span>
    </button>
  );
}

interface FilterBarProps {
  surface: MissionTimelineSurface;
  filter: MissionTimelineFilter;
  counts: MissionTimelineCounts;
  labels: MissionTimelineLabels;
  onSelect: (next: MissionTimelineFilter) => void;
}

function TimelineFilterBar({ surface, filter, counts, labels, onSelect }: FilterBarProps) {
  const groupId = useId();
  const reduced = useReducedMotion();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillMeta: Record<MissionTimelineFilter, { label: string; count: number }> = {
    all: { label: labels.filterAll, count: counts.all },
    running: { label: labels.filterRunning, count: counts.running },
    waiting: { label: labels.filterWaiting, count: counts.waiting },
    failed: { label: labels.filterFailed, count: counts.failed },
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const nextIdx = resolveNextFilterIndex(event.key, index);
    if (nextIdx === null) return;
    event.preventDefault();
    onSelect(FILTER_ORDER[nextIdx]!);
    buttonRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={labels.filterGroupLabel}
      data-slot="mission-timeline-filters"
      className={mtFilterGroupClass(surface)}
    >
      {FILTER_ORDER.map((key, index) => (
        <FilterPillButton
          key={key}
          filterKey={key}
          label={pillMeta[key].label}
          count={pillMeta[key].count}
          active={filter === key}
          surface={surface}
          groupId={groupId}
          reduced={reduced}
          registerRef={(el) => {
            buttonRefs.current[index] = el;
          }}
          onSelect={() => onSelect(key)}
          onKeyDown={handleKeyDown(index)}
        />
      ))}
    </div>
  );
}

interface MissionTimelineBodyProps {
  surface: MissionTimelineSurface;
  state: MissionTimelineState;
  onOpenTask?: (task: LaneTask) => void;
}

function MissionTimelineBody({ surface, state, onOpenTask }: MissionTimelineBodyProps) {
  const lanesData = useMemo(
    () => ({ agents: state.filtered.agents, tasks: state.filtered.tasks }),
    [state.filtered.agents, state.filtered.tasks],
  );
  if (!state.workingData) return null;
  const recapSince = state.workingData.since ?? state.clockNow - 45 * 60_000;

  return (
    <>
      <TimelineRecapStrip
        surface={surface}
        since={recapSince}
        now={state.clockNow}
        events={state.filtered.events}
        agents={state.workingData.agents}
        hoveredAgentId={state.hoveredAgentId}
        onHoverAgent={state.setHoveredAgentId}
        labels={state.labels}
      />
      <div data-slot="mission-timeline-grid" className={mtMainGridClass}>
        <AgentLanes
          data={lanesData}
          title={state.labels.lanesTitle}
          span={state.span}
          now={state.clockNow}
          onApprove={state.onApprove}
          onReject={state.onReject}
          onOpen={onOpenTask}
          labels={{ empty: state.labels.lanesEmpty }}
          className={mtLanesClass(surface)}
        />
        <TimelineNeedsInbox
          surface={surface}
          items={state.inboxItems}
          clockNow={state.clockNow}
          hoveredAgentId={state.hoveredAgentId}
          onHoverAgent={state.setHoveredAgentId}
          onApprove={state.onApprove}
          onReject={state.onReject}
          onRetry={state.onRetryTask}
          labels={state.labels}
        />
      </div>
    </>
  );
}

interface MissionTimelineHeaderProps {
  titleId: string;
  heading: MissionTimelineProps["title"];
  surface: MissionTimelineSurface;
  state: MissionTimelineState;
}

function MissionTimelineHeader({ titleId, heading, surface, state }: MissionTimelineHeaderProps) {
  return (
    <header
      data-slot="mission-timeline-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <h2
        id={titleId}
        className="m-0 text-base leading-6 font-semibold tracking-tight text-foreground"
      >
        {heading}
      </h2>
      {state.status === "success" ? (
        <TimelineFilterBar
          surface={surface}
          filter={state.filter}
          counts={state.counts}
          labels={state.labels}
          onSelect={state.setFilter}
        />
      ) : null}
    </header>
  );
}

export function MissionTimeline<TSource = MissionTimelineData>(
  props: MissionTimelineProps<TSource>,
) {
  const titleId = useId();
  const surface = props.surface ?? "clean";
  const state = useMissionTimelineState(props);
  const heading = props.title ?? state.workingData?.title ?? state.labels.title;

  return (
    <section
      aria-label={props.label}
      aria-labelledby={props.label ? undefined : titleId}
      aria-busy={state.status === "loading" || undefined}
      data-slot="mission-timeline"
      data-surface={surface}
      data-status={state.status}
      className={mtRootClass(props.className)}
      {...pickMissionSectionAttrs(props as MissionTimelineProps<unknown>)}
    >
      <MissionTimelineHeader titleId={titleId} heading={heading} surface={surface} state={state} />
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={5}
      >
        <MissionTimelineBody surface={surface} state={state} onOpenTask={props.onOpenTask} />
      </DataState>
    </section>
  );
}
