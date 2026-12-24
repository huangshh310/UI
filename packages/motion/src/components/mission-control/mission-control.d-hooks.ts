"use client";

import { resolveDataStatus, useAdaptedData, type DataStatus } from "@matt-ui/ui/data-state";
import { type ComponentProps, useEffect, useMemo, useState } from "react";
import type { FleetAction } from "../agent-fleet/index.js";
import {
  applyAgentAction,
  buildInboxItems,
  countMissionAgents,
  DEFAULT_MISSION_CONTROL_LABELS,
  filterMissionAgents,
  filterMissionEvents,
  findOwnerLeadId,
  syncEventsAfterAction,
  type MissionCounts,
  type MissionInboxItem,
} from "./mission-control.a-model.js";
import type {
  MissionControlAgent,
  MissionControlData,
  MissionControlEvent,
  MissionControlLabels,
  MissionControlProps,
  MissionFilter,
} from "./mission-control.types.js";

const EMPTY_AGENTS: readonly MissionControlAgent[] = [];
const EMPTY_EVENTS: readonly MissionControlEvent[] = [];

const OWN_PROP_KEYS = new Set([
  "data",
  "adapter",
  "status",
  "error",
  "onRetry",
  "loadingState",
  "emptyState",
  "errorState",
  "surface",
  "title",
  "filter",
  "defaultFilter",
  "onFilterChange",
  "openLeadId",
  "defaultOpenLeadId",
  "onOpenLeadChange",
  "onResolve",
  "onSelectAgent",
  "now",
  "formatValue",
  "label",
  "labels",
  "className",
]);

export function pickMissionSectionAttrs<TSource>(
  props: MissionControlProps<TSource>,
): Omit<ComponentProps<"section">, "title" | "children"> {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWN_PROP_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"section">, "title" | "children">;
}

interface LocalMissionSnapshot {
  source: MissionControlData | undefined;
  agents: readonly MissionControlAgent[];
  events: readonly MissionControlEvent[];
}

function useMissionClock(fixedNow: number | undefined, ticking: boolean): number {
  const [clockNow, setClockNow] = useState<number>(() => fixedNow ?? Date.now());

  useEffect(() => {
    if (fixedNow !== undefined || !ticking) return;
    const timer = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [fixedNow, ticking]);

  return fixedNow ?? clockNow;
}

function useMissionFilterState(
  controlled: MissionFilter | undefined,
  defaultFilter: MissionFilter | undefined,
  onFilterChange: ((filter: MissionFilter) => void) | undefined,
) {
  const [innerFilter, setInnerFilter] = useState<MissionFilter>(defaultFilter ?? "all");
  const filter = controlled ?? innerFilter;

  function setFilter(next: MissionFilter) {
    if (controlled === undefined) setInnerFilter(next);
    onFilterChange?.(next);
  }

  return { filter, setFilter };
}

function useMissionLeadState(
  filteredAgents: readonly MissionControlAgent[],
  controlledOpen: string | null | undefined,
  defaultOpen: string | null | undefined,
  onOpenChange: ((id: string | null) => void) | undefined,
) {
  const [innerOpen, setInnerOpen] = useState<string | null | undefined>(defaultOpen);
  const candidate =
    controlledOpen !== undefined
      ? controlledOpen
      : innerOpen === undefined
        ? (filteredAgents[0]?.id ?? null)
        : innerOpen;
  const openLeadId =
    candidate !== null && filteredAgents.some((a) => a.id === candidate)
      ? candidate
      : (filteredAgents[0]?.id ?? null);

  function setOpenLeadId(next: string | null) {
    if (controlledOpen === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  }

  return { openLeadId, setOpenLeadId };
}

function useMissionSnapshot(adapted: MissionControlData | undefined) {
  const [snapshot, setSnapshot] = useState<LocalMissionSnapshot>(() => ({
    source: adapted,
    agents: adapted?.agents ?? EMPTY_AGENTS,
    events: adapted?.events ?? EMPTY_EVENTS,
  }));
  const currentAgents =
    snapshot.source === adapted ? snapshot.agents : (adapted?.agents ?? EMPTY_AGENTS);
  const currentEvents =
    snapshot.source === adapted ? snapshot.events : (adapted?.events ?? EMPTY_EVENTS);

  function applyAction(agentId: string, action: FleetAction, now: number) {
    setSnapshot({
      source: adapted,
      agents: applyAgentAction(currentAgents, agentId, action, now),
      events: syncEventsAfterAction(currentEvents, agentId, action),
    });
  }

  return { currentAgents, currentEvents, applyAction };
}

function useMissionHover(
  filteredAgents: readonly MissionControlAgent[],
  openLeadId: string | null,
  setOpenLeadId: (next: string | null) => void,
) {
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);

  function handleHoverAgent(agentId: string | null) {
    setHoveredAgentId(agentId);
    if (!agentId) return;
    const owner = findOwnerLeadId(filteredAgents, agentId);
    if (owner && owner !== openLeadId) setOpenLeadId(owner);
  }

  return { hoveredAgentId, handleHoverAgent };
}

export interface MissionControlViewState {
  status: DataStatus;
  labels: MissionControlLabels;
  filter: MissionFilter;
  setFilter: (next: MissionFilter) => void;
  clockNow: number;
  since: number;
  until: number;
  counts: MissionCounts;
  filteredAgents: readonly MissionControlAgent[];
  filteredEvents: readonly MissionControlEvent[];
  inboxItems: readonly MissionInboxItem[];
  openLeadId: string | null;
  setOpenLeadId: (next: string | null) => void;
  hoveredAgentId: string | null;
  handleHoverAgent: (agentId: string | null) => void;
  handleResolve: (agent: MissionControlAgent, action: FleetAction) => void;
  dataTitle?: string;
}

function useMissionDerived(
  currentAgents: readonly MissionControlAgent[],
  currentEvents: readonly MissionControlEvent[],
  filter: MissionFilter,
) {
  const counts = useMemo(() => countMissionAgents(currentAgents), [currentAgents]);
  const filteredAgents = useMemo(
    () => filterMissionAgents(currentAgents, filter),
    [currentAgents, filter],
  );
  const filteredEvents = useMemo(
    () => filterMissionEvents(currentEvents, currentAgents, filter),
    [currentEvents, currentAgents, filter],
  );
  const inboxItems = useMemo(() => buildInboxItems(currentAgents, filter), [currentAgents, filter]);
  return { counts, filteredAgents, filteredEvents, inboxItems };
}

function useMissionInteraction<TSource>(
  filteredAgents: readonly MissionControlAgent[],
  props: MissionControlProps<TSource>,
) {
  const { openLeadId, setOpenLeadId } = useMissionLeadState(
    filteredAgents,
    props.openLeadId,
    props.defaultOpenLeadId,
    props.onOpenLeadChange,
  );
  const { hoveredAgentId, handleHoverAgent } = useMissionHover(
    filteredAgents,
    openLeadId,
    setOpenLeadId,
  );
  return { openLeadId, setOpenLeadId, hoveredAgentId, handleHoverAgent };
}

export function useMissionControlState<TSource>(
  props: MissionControlProps<TSource>,
): MissionControlViewState {
  const adapted = useAdaptedData<MissionControlData, TSource>(props);
  const { currentAgents, currentEvents, applyAction } = useMissionSnapshot(adapted);
  const status = resolveDataStatus(props.status, !adapted || currentAgents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_MISSION_CONTROL_LABELS, ...props.labels }),
    [props.labels],
  );
  const { filter, setFilter } = useMissionFilterState(
    props.filter,
    props.defaultFilter,
    props.onFilterChange,
  );
  const derived = useMissionDerived(currentAgents, currentEvents, filter);
  const ticking = status === "success" && derived.counts.running + derived.counts.waiting > 0;
  const clockNow = useMissionClock(props.now, ticking);
  const interaction = useMissionInteraction(derived.filteredAgents, props);

  function handleResolve(agent: MissionControlAgent, action: FleetAction) {
    applyAction(agent.id, action, clockNow);
    props.onResolve?.(agent, action);
  }

  return {
    status,
    labels,
    filter,
    setFilter,
    clockNow,
    since: adapted?.since ?? clockNow - 45 * 60_000,
    until: adapted?.until ?? clockNow,
    ...derived,
    ...interaction,
    handleResolve,
    dataTitle: adapted?.title,
  };
}
