"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { LayoutGroup, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import {
  clampRelaySlots,
  clampRelayWarnAt,
  deriveRelayLanes,
  resolveContextRelayData,
} from "./context-relay.a-model.js";
import { RelayInstanceCard, RelayStandbyCard } from "./context-relay.b-instance.js";
import { RelayQueueTray } from "./context-relay.c-queue.js";
import { RelayHandoffBridge } from "./context-relay.d-bridge.js";
import type {
  ContextRelayData,
  ContextRelayLabels,
  ContextRelayProps,
  RelayLaneModel,
  RelayViewContext,
} from "./context-relay.types.js";
import {
  CONTEXT_RELAY_CSS,
  ctxrGridClass,
  ctxrRootClass,
  ctxrStateWrapClass,
  DEFAULT_CONTEXT_RELAY_LABELS,
  omitContextRelayProps,
  pickRelayDataStateProps,
} from "./context-relay.variants.js";

interface RelayLaneColumnProps {
  lane: RelayLaneModel;
  ctx: RelayViewContext;
}

function RelayLaneColumn({ lane, ctx }: RelayLaneColumnProps) {
  return (
    <div
      data-slot="ctxr-lane"
      data-lane-index={lane.index}
      data-instance-id={lane.instance?.id}
      className="relative flex min-w-0 flex-col gap-2.5"
    >
      <div className="relative flex min-h-[115px] items-stretch">
        {lane.instance ? (
          <RelayInstanceCard instance={lane.instance} ctx={ctx} />
        ) : (
          <RelayStandbyCard ctx={ctx} />
        )}
        {lane.bridge ? <RelayHandoffBridge bridge={lane.bridge} ctx={ctx} /> : null}
      </div>
      <RelayQueueTray lane={lane} ctx={ctx} />
    </div>
  );
}

interface ContextRelayStageProps {
  data: ContextRelayData;
  slots: number;
  ctx: RelayViewContext;
}

function ContextRelayStage({ data, slots, ctx }: ContextRelayStageProps) {
  const lanes = useMemo(() => deriveRelayLanes(data, slots, ctx.warnAt), [data, slots, ctx.warnAt]);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      <section
        aria-label={ctx.labels.regionLabel}
        data-slot="ctxr-grid"
        className={ctxrGridClass(lanes.length)}
      >
        {lanes.map((lane) => (
          <RelayLaneColumn key={lane.instance?.id ?? `slot-${lane.index}`} lane={lane} ctx={ctx} />
        ))}
      </section>
    </LayoutGroup>
  );
}

function useContextRelayModel<TSource>(props: ContextRelayProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<ContextRelayData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveContextRelayData(
        { instances: props.instances, tasks: props.tasks, handoffs: props.handoffs },
        adapted,
      ),
    [props.instances, props.tasks, props.handoffs, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const surface = props.surface ?? "clean";
  const slots = clampRelaySlots(props.slots);
  const warnAt = clampRelayWarnAt(props.warnAt);
  const labels = useMemo<ContextRelayLabels>(
    () => ({ ...DEFAULT_CONTEXT_RELAY_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctx = useMemo<RelayViewContext>(
    () => ({ idPrefix, surface, warnAt, labels, reducedMotion }),
    [idPrefix, surface, warnAt, labels, reducedMotion],
  );
  return { resolved, status, surface, slots, ctx };
}

export function ContextRelay<TSource = ContextRelayData>(props: ContextRelayProps<TSource>) {
  const model = useContextRelayModel(props);
  const raw = props as ContextRelayProps<unknown>;

  return (
    <div
      data-slot="context-relay"
      data-surface={model.surface}
      data-status={model.status}
      aria-busy={model.status === "loading" || undefined}
      className={ctxrRootClass(props.className)}
      {...omitContextRelayProps(raw)}
    >
      <style>{CONTEXT_RELAY_CSS}</style>
      <DataState
        status={model.status}
        labels={model.ctx.labels}
        skeletonRows={4}
        className={ctxrStateWrapClass(model.surface)}
        {...pickRelayDataStateProps(raw)}
      >
        {model.resolved ? (
          <ContextRelayStage data={model.resolved} slots={model.slots} ctx={model.ctx} />
        ) : null}
      </DataState>
    </div>
  );
}
