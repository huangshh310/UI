"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { RelayFooter, RelayHeader } from "./handoff-relay.chrome.js";
import { useRelayClock, useRelayProgressEffects } from "./handoff-relay.clock.js";
import { RelayLogList } from "./handoff-relay.log.js";
import {
  DEFAULT_HANDOFF_RELAY_LABELS,
  defaultFormatRelayCost,
  deriveRelaySnapshot,
  formatRelaySeconds,
  type RelayView,
} from "./handoff-relay.model.js";
import { RelayAgentRail } from "./handoff-relay.rail.js";
import type {
  HandoffRelayBaseProps,
  HandoffRelayData,
  HandoffRelayProps,
} from "./handoff-relay.types.js";
import { relayMotion, relaySurfaceStyles } from "./handoff-relay.variants.js";

function extractRelaySectionProps<TSource>(props: HandoffRelayProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    task: _tk,
    surface: _sf,
    time: _tm,
    defaultTime: _dt,
    onTimeChange: _otc,
    autoPlay: _ap,
    speed: _sp,
    formatCost: _fc,
    formatDuration: _fd,
    labels: _lb,
    onHandoff: _oh,
    onFinish: _of,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useRelayView(
  props: Pick<HandoffRelayBaseProps, "labels" | "formatCost" | "formatDuration">,
): RelayView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_HANDOFF_RELAY_LABELS,
      ...props.labels,
      status: { ...DEFAULT_HANDOFF_RELAY_LABELS.status, ...props.labels?.status },
      endStatus: { ...DEFAULT_HANDOFF_RELAY_LABELS.endStatus, ...props.labels?.endStatus },
    }),
    [props.labels],
  );
  return {
    labels,
    formatCost: props.formatCost ?? defaultFormatRelayCost,
    formatDuration: props.formatDuration ?? formatRelaySeconds,
  };
}

const EMPTY_AGENTS: readonly HandoffRelayData["agents"][number][] = [];
const EMPTY_EVENTS: readonly HandoffRelayData["events"][number][] = [];

function useRelayRuntime(
  props: HandoffRelayBaseProps,
  data: HandoffRelayData | undefined,
  status: "loading" | "empty" | "error" | "success",
  view: RelayView,
) {
  const agents = data?.agents ?? EMPTY_AGENTS;
  const events = data?.events ?? EMPTY_EVENTS;
  const totalDurationMs = useMemo(
    () => events.reduce((max, ev) => Math.max(max, ev.at), 0),
    [events],
  );
  const clock = useRelayClock(props, totalDurationMs, status === "success");
  const snapshot = useMemo(
    () => deriveRelaySnapshot(agents, events, clock.currentTime),
    [agents, clock.currentTime, events],
  );
  const announce = useRelayProgressEffects(
    snapshot.currentTime,
    snapshot.totalDurationMs,
    snapshot.activeAgentId,
    snapshot.endStatus,
    view.labels,
    props.onHandoff,
    props.onFinish,
  );
  return { clock, snapshot, announce };
}

function RelayBodyRegion({
  props,
  status,
  view,
  surface,
  clock,
  snapshot,
}: {
  props: HandoffRelayBaseProps;
  status: "loading" | "empty" | "error" | "success";
  view: RelayView;
  surface: "clean" | "classic";
  clock: ReturnType<typeof useRelayClock>;
  snapshot: ReturnType<typeof deriveRelaySnapshot>;
}) {
  return (
    <div className={relaySurfaceStyles[surface].bodyWell}>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <RelayAgentRail
          snapshots={snapshot.agentSnapshots}
          paused={!clock.playing && !clock.controlled}
          controlled={clock.controlled}
          view={view}
          onJump={clock.jumpTo}
        />
        <RelayLogList events={snapshot.visibleEvents} agentById={snapshot.agentById} view={view} />
        <RelayFooter snapshot={snapshot} clock={clock} view={view} surface={surface} />
      </DataState>
    </div>
  );
}

export function HandoffRelay<TSource = HandoffRelayData>(props: HandoffRelayProps<TSource>) {
  const surface = props.surface ?? "clean";
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  const view = useRelayView(props);
  const { clock, snapshot, announce } = useRelayRuntime(props, data, status, view);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="handoff-relay"
      data-surface={surface}
      data-status={status}
      className={cn(relaySurfaceStyles[surface].shell, props.className)}
      {...extractRelaySectionProps(props)}
    >
      <style>{relayMotion}</style>
      <RelayHeader
        headingId={headingId}
        title={props.title ?? view.labels.title}
        task={props.task}
        showMetrics={status === "success"}
        currentTime={snapshot.currentTime}
        totalCost={snapshot.totalCost}
        view={view}
        surface={surface}
      />
      <RelayBodyRegion
        props={props}
        status={status}
        view={view}
        surface={surface}
        clock={clock}
        snapshot={snapshot}
      />
      <output aria-live="polite" className="sr-only">
        {announce}
      </output>
    </section>
  );
}
