"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef } from "react";
import {
  deriveModelCascade,
  formatCurrency,
  formatLatency,
  isCascadeDataEmpty,
  normalizeWindow,
} from "./model-cascade.a-model.js";
import { ModelCascadeWires, useCascadeWireCoords } from "./model-cascade.b-wires.js";
import { CascadeIncomingCard, CascadeTierCard } from "./model-cascade.c-tiers.js";
import type {
  ModelCascadeData,
  ModelCascadeDerived,
  ModelCascadeLabels,
  ModelCascadeMetrics,
  ModelCascadeProps,
  ModelCascadeViewContext,
} from "./model-cascade.types.js";
import {
  DEFAULT_MODEL_CASCADE_LABELS,
  MCAS_CLS,
  mcasRootClass,
  mcasStageGridClass,
  mcasStateWrapClass,
  mcasSummaryTileClass,
  omitModelCascadeProps,
  pickDataStateProps,
} from "./model-cascade.variants.js";

function useCascadeViewContext<TSource>(
  props: ModelCascadeProps<TSource>,
): ModelCascadeViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ModelCascadeLabels>(
    () => ({ ...DEFAULT_MODEL_CASCADE_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useCascadeStageRefs(tierCount: number) {
  const stageRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLElement>(null);
  const tierElsRef = useRef<(HTMLElement | null)[]>([]);
  const coords = useCascadeWireCoords({ stageRef, leftRef, tierElsRef }, tierCount);

  const setTierRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      tierElsRef.current[index] = el;
    },
    [],
  );

  return { stageRef, leftRef, coords, setTierRef };
}

function CascadeSummaryRow({
  metrics,
  ctx,
}: {
  metrics: ModelCascadeMetrics;
  ctx: ModelCascadeViewContext;
}) {
  const { labels, surface } = ctx;
  const tileClass = mcasSummaryTileClass(surface);

  return (
    <dl data-slot="mcas-summary" className={MCAS_CLS.summarySlot}>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.costPer1kMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-cost" className={MCAS_CLS.metricMain}>
            {formatCurrency(metrics.costPer1k)}
          </output>
          <span data-slot="mcas-baseline-cost" className={MCAS_CLS.metricSub}>
            {labels.versusLabel(formatCurrency(metrics.baselineCostPer1k))}
          </span>
        </dd>
      </div>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.medianTimeMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-latency" className={MCAS_CLS.metricMain}>
            {formatLatency(metrics.medianLatencyMs)}
          </output>
          <span data-slot="mcas-baseline-latency" className={MCAS_CLS.metricSub}>
            {labels.versusLabel(formatLatency(metrics.baselineLatencyMs))}
          </span>
        </dd>
      </div>
      <div className={tileClass}>
        <dt className={MCAS_CLS.metricTerm}>{labels.savedMetric}</dt>
        <dd className={MCAS_CLS.metricValueRow}>
          <output data-slot="mcas-metric-saved" className={MCAS_CLS.metricSaved}>
            {metrics.savedPct}%
          </output>
        </dd>
      </div>
    </dl>
  );
}

function ModelCascadeStage({
  derived,
  ctx,
}: {
  derived: ModelCascadeDerived;
  ctx: ModelCascadeViewContext;
}) {
  const { stageRef, leftRef, coords, setTierRef } = useCascadeStageRefs(derived.tierStats.length);

  return (
    <section
      ref={stageRef}
      aria-label={ctx.labels.regionLabel}
      data-slot="mcas-stage"
      className={mcasStageGridClass}
    >
      <ModelCascadeWires
        coords={coords}
        tierStats={derived.tierStats}
        settledIndex={derived.settledIndex}
        reducedMotion={ctx.reducedMotion}
      />
      <CascadeIncomingCard
        cardRef={leftRef}
        request={derived.latest}
        settledTier={derived.settledTier}
        ctx={ctx}
      />
      {derived.tierStats.map((stat) => (
        <CascadeTierCard key={stat.tier.id} stat={stat} ctx={ctx} setRef={setTierRef(stat.index)} />
      ))}
      <CascadeSummaryRow metrics={derived.metrics} ctx={ctx} />
    </section>
  );
}

export function ModelCascade<TSource = ModelCascadeData>(props: ModelCascadeProps<TSource>) {
  const ctx = useCascadeViewContext(props);
  const windowSize = normalizeWindow(props.window);
  const adapted = useAdaptedData<ModelCascadeData, TSource>(props);
  const status = resolveDataStatus(props.status, isCascadeDataEmpty(adapted));
  const derived = useMemo(
    () => deriveModelCascade(adapted, props.baseline, windowSize),
    [adapted, props.baseline, windowSize],
  );
  const raw = props as ModelCascadeProps<unknown>;

  return (
    <div
      data-slot="model-cascade"
      data-surface={ctx.surface}
      data-status={status}
      data-settled-tier={derived.settledTier?.tier.id}
      aria-busy={status === "loading" || undefined}
      className={mcasRootClass(props.className)}
      {...omitModelCascadeProps(raw)}
    >
      <DataState
        status={status}
        labels={ctx.labels}
        skeletonRows={3}
        className={mcasStateWrapClass(ctx.surface)}
        {...pickDataStateProps(raw)}
      >
        {adapted ? <ModelCascadeStage derived={derived} ctx={ctx} /> : null}
      </DataState>
    </div>
  );
}
