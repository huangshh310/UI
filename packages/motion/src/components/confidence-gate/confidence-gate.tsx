"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  clampThreshold,
  DEFAULT_THRESHOLD,
  deriveConfidenceGate,
  isGateDataEmpty,
  normalizeMin,
  normalizeWindow,
} from "./confidence-gate.a-model.js";
import { ConfidenceGateWires, useGateWireCoords } from "./confidence-gate.b-wires.js";
import { GateCenterCard } from "./confidence-gate.c-plot.js";
import { GateIncomingCard, GateTargetsColumn } from "./confidence-gate.d-cards.js";
import type {
  ConfidenceGateData,
  ConfidenceGateDerived,
  ConfidenceGateLabels,
  ConfidenceGateProps,
  ConfidenceGateViewContext,
} from "./confidence-gate.types.js";
import {
  cgtRootClass,
  cgtStageGridClass,
  cgtStateWrapClass,
  DEFAULT_CONFIDENCE_GATE_LABELS,
  omitConfidenceGateProps,
  pickDataStateProps,
} from "./confidence-gate.variants.js";

function useGateViewContext<TSource>(
  props: ConfidenceGateProps<TSource>,
): ConfidenceGateViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ConfidenceGateLabels>(
    () => ({ ...DEFAULT_CONFIDENCE_GATE_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useGateThreshold<TSource>(props: ConfidenceGateProps<TSource>, min: number) {
  const { threshold, defaultThreshold, onThresholdChange } = props;
  const [internal, setInternal] = useState<number>(() =>
    clampThreshold(defaultThreshold ?? DEFAULT_THRESHOLD, min),
  );
  const controlled = threshold !== undefined;
  const value = clampThreshold(controlled ? threshold : internal, min);

  const update = useCallback(
    (nextRaw: number) => {
      const next = clampThreshold(nextRaw, min);
      if (!controlled) setInternal(next);
      onThresholdChange?.(next);
    },
    [controlled, min, onThresholdChange],
  );

  return { value, update };
}

interface ConfidenceGateStageProps {
  data: ConfidenceGateData;
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

function useGateStageRefs() {
  const stageRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<HTMLDivElement>(null);
  const humanRef = useRef<HTMLDivElement>(null);
  const coords = useGateWireCoords({ stageRef, leftRef, midRef, autoRef, humanRef });
  return { stageRef, leftRef, midRef, autoRef, humanRef, coords };
}

function ConfidenceGateStage({
  data,
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: ConfidenceGateStageProps) {
  const { stageRef, leftRef, midRef, autoRef, humanRef, coords } = useGateStageRefs();
  return (
    <section
      ref={stageRef}
      aria-label={ctx.labels.regionLabel}
      data-slot="cgt-stage"
      className={cgtStageGridClass}
    >
      <ConfidenceGateWires
        coords={coords}
        latestRoute={derived.latestRoute}
        reducedMotion={ctx.reducedMotion}
      />
      <GateIncomingCard
        cardRef={leftRef}
        decision={derived.latest}
        latestRoute={derived.latestRoute}
        ctx={ctx}
      />
      <GateCenterCard
        cardRef={midRef}
        model={data.model}
        derived={derived}
        threshold={threshold}
        min={min}
        ctx={ctx}
        onThresholdChange={onThresholdChange}
      />
      <GateTargetsColumn
        autoRef={autoRef}
        humanRef={humanRef}
        autoTarget={data.autoTarget}
        humanTarget={data.humanTarget}
        metrics={derived.metrics}
        latestRoute={derived.latestRoute}
        ctx={ctx}
      />
    </section>
  );
}

export function ConfidenceGate<TSource = ConfidenceGateData>(props: ConfidenceGateProps<TSource>) {
  const ctx = useGateViewContext(props);
  const min = normalizeMin(props.min);
  const windowSize = normalizeWindow(props.window);
  const adapted = useAdaptedData<ConfidenceGateData, TSource>(props);
  const thresholdState = useGateThreshold(props, min);
  const status = resolveDataStatus(props.status, isGateDataEmpty(adapted));
  const derived = useMemo(
    () => deriveConfidenceGate(adapted, thresholdState.value, min, windowSize),
    [adapted, thresholdState.value, min, windowSize],
  );
  const raw = props as ConfidenceGateProps<unknown>;

  return (
    <div
      data-slot="confidence-gate"
      data-surface={ctx.surface}
      data-status={status}
      data-route={derived.latestRoute}
      aria-busy={status === "loading" || undefined}
      className={cgtRootClass(props.className)}
      {...omitConfidenceGateProps(raw)}
    >
      <DataState
        status={status}
        labels={ctx.labels}
        skeletonRows={3}
        className={cgtStateWrapClass(ctx.surface)}
        {...pickDataStateProps(raw)}
      >
        {adapted ? (
          <ConfidenceGateStage
            data={adapted}
            derived={derived}
            threshold={thresholdState.value}
            min={min}
            ctx={ctx}
            onThresholdChange={thresholdState.update}
          />
        ) : null}
      </DataState>
    </div>
  );
}
