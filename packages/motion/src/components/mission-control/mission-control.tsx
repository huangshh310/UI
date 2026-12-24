"use client";

import { DataState } from "@matt-ui/ui/data-state";
import { motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, type ReactNode, useId } from "react";
import { AgentFleet } from "../agent-fleet/index.js";
import type { MissionCounts } from "./mission-control.a-model.js";
import { MissionRecapStrip } from "./mission-control.b-recap.js";
import { MissionNeedsInbox } from "./mission-control.c-inbox.js";
import {
  pickMissionSectionAttrs,
  useMissionControlState,
  type MissionControlViewState,
} from "./mission-control.d-hooks.js";
import type {
  MissionControlAgent,
  MissionControlData,
  MissionControlLabels,
  MissionControlProps,
  MissionControlSurface,
  MissionFilter,
} from "./mission-control.types.js";
import {
  MISSION_FILTER_THUMB_CLASS,
  missionFilterPillClass,
  missionFilterTrackClass,
  missionPanelClass,
  missionRootClass,
  missionTrayClass,
} from "./mission-control.variants.js";

const FILTER_ORDER: readonly MissionFilter[] = ["all", "running", "waiting", "failed"];
const SPRING_TRANSITION = { type: "spring", stiffness: 460, damping: 34, mass: 0.65 } as const;

function nextFilterIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

interface FilterOption {
  id: MissionFilter;
  label: string;
  count: number;
}

function buildFilterOptions(labels: MissionControlLabels, counts: MissionCounts): FilterOption[] {
  return [
    { id: "all", label: labels.filterAll, count: counts.all },
    { id: "running", label: labels.filterRunning, count: counts.running },
    { id: "waiting", label: labels.filterWaiting, count: counts.waiting },
    { id: "failed", label: labels.filterFailed, count: counts.failed },
  ];
}

interface MissionFilterPillProps {
  option: FilterOption;
  active: boolean;
  groupId: string;
  reduced: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function MissionFilterPill(props: MissionFilterPillProps) {
  const { option, active, groupId, reduced, onSelect, onKeyDown } = props;
  return (
    <button
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      data-slot="mission-filter-pill"
      data-filter={option.id}
      data-state={active ? "active" : "inactive"}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={missionFilterPillClass(active)}
    >
      {active ? (
        <motion.span
          layoutId={`mc-filter-${groupId}`}
          transition={reduced ? { duration: 0 } : SPRING_TRANSITION}
          className={MISSION_FILTER_THUMB_CLASS}
        />
      ) : null}
      <span className="relative z-10">{option.label}</span>
      <span className="relative z-10 text-[11px] opacity-75 tabular-nums">{option.count}</span>
    </button>
  );
}

interface MissionFilterBarProps {
  filter: MissionFilter;
  counts: MissionCounts;
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onChange: (next: MissionFilter) => void;
}

function MissionFilterBar({ filter, counts, surface, labels, onChange }: MissionFilterBarProps) {
  const groupId = useId();
  const reduced = useReducedMotion() === true;
  const options = buildFilterOptions(labels, counts);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIdx = nextFilterIndex(event.key, index, options.length);
    if (nextIdx === null) return;
    event.preventDefault();
    const nextFilter = FILTER_ORDER[nextIdx];
    if (!nextFilter) return;
    onChange(nextFilter);
    const radios =
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    radios?.[nextIdx]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={labels.filterGroupLabel}
      data-slot="mission-filter-bar"
      className={missionFilterTrackClass(surface)}
    >
      {options.map((option, index) => (
        <MissionFilterPill
          key={option.id}
          option={option}
          active={option.id === filter}
          groupId={groupId}
          reduced={reduced}
          onSelect={() => onChange(option.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  );
}

interface MissionHeaderProps {
  title: ReactNode;
  showFilters: boolean;
  filter: MissionFilter;
  counts: MissionCounts;
  surface: MissionControlSurface;
  labels: MissionControlLabels;
  onFilterChange: (next: MissionFilter) => void;
}

function MissionHeader(props: MissionHeaderProps) {
  return (
    <header
      data-slot="mission-control-header"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <h2 className="m-0 text-base leading-6 font-medium tracking-tight text-foreground">
        {props.title}
      </h2>
      {props.showFilters ? (
        <MissionFilterBar
          filter={props.filter}
          counts={props.counts}
          surface={props.surface}
          labels={props.labels}
          onChange={props.onFilterChange}
        />
      ) : null}
    </header>
  );
}

interface MissionWorkspaceProps {
  state: MissionControlViewState;
  surface: MissionControlSurface;
  formatValue?: (amount: number) => string;
  onSelectAgent?: (agent: MissionControlAgent) => void;
}

function MissionWorkspace({ state, surface, formatValue, onSelectAgent }: MissionWorkspaceProps) {
  return (
    <div className="flex flex-col gap-4">
      <MissionRecapStrip
        since={state.since}
        until={state.until}
        clockNow={state.clockNow}
        events={state.filteredEvents}
        surface={surface}
        labels={state.labels}
        onHoverAgent={state.handleHoverAgent}
      />
      <div className="@container/mcc w-full min-w-0">
        <div className="grid grid-cols-1 items-stretch gap-4 @[820px]/mcc:grid-cols-[minmax(0,1fr)_304px]">
          <div data-slot="mission-fleet-pane" className={missionTrayClass(surface)}>
            <div className={missionPanelClass(surface, "p-3")}>
              <AgentFleet
                data={state.filteredAgents}
                title={state.labels.fleetTitle}
                open={state.openLeadId}
                onOpenChange={state.setOpenLeadId}
                onResolve={state.handleResolve}
                onSelect={onSelectAgent}
                now={state.clockNow}
                formatValue={formatValue}
                className="mx-0 max-w-none"
                labels={{ empty: state.labels.empty }}
              />
            </div>
          </div>
          <MissionNeedsInbox
            items={state.inboxItems}
            clockNow={state.clockNow}
            surface={surface}
            hoveredAgentId={state.hoveredAgentId}
            labels={state.labels}
            onHoverAgent={state.handleHoverAgent}
            onResolve={state.handleResolve}
          />
        </div>
      </div>
    </div>
  );
}

export function MissionControl<TSource = MissionControlData>(props: MissionControlProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const state = useMissionControlState(props);
  const title = props.title ?? state.dataTitle ?? state.labels.title;

  return (
    <section
      {...pickMissionSectionAttrs(props)}
      aria-label={props.label ?? `${state.labels.regionLabel} ${regionId}`}
      aria-busy={state.status === "loading" || undefined}
      data-slot="mission-control"
      data-surface={surface}
      data-status={state.status}
      className={missionRootClass(props.className)}
    >
      <MissionHeader
        title={title}
        showFilters={state.status === "success"}
        filter={state.filter}
        counts={state.counts}
        surface={surface}
        labels={state.labels}
        onFilterChange={state.setFilter}
      />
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
        <MissionWorkspace
          state={state}
          surface={surface}
          formatValue={props.formatValue}
          onSelectAgent={props.onSelectAgent}
        />
      </DataState>
    </section>
  );
}
