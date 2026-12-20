"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { GuardrailDetailPanel } from "./guardrail-funnel.detail.js";
import { GuardrailHeader } from "./guardrail-funnel.header.js";
import {
  computeFunnelGeometry,
  DEFAULT_GUARDRAIL_FUNNEL_LABELS,
  formatGuardrailCount,
} from "./guardrail-funnel.model.js";
import { GuardrailStageList } from "./guardrail-funnel.stages.js";
import {
  type GuardrailFunnelController,
  useGuardrailFunnelState,
} from "./guardrail-funnel.state.js";
import type {
  GuardrailFunnelBaseProps,
  GuardrailFunnelData,
  GuardrailFunnelLabels,
  GuardrailFunnelProps,
  GuardrailStage,
} from "./guardrail-funnel.types.js";
import { guardrailFunnelMotion, guardrailFunnelVariants } from "./guardrail-funnel.variants.js";

function extractSectionRest<TSource>(props: GuardrailFunnelProps<TSource>) {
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
    agent: _a,
    live: _l,
    surface: _sf,
    ranges: _rs,
    range: _r,
    defaultRange: _dr,
    onRangeChange: _orc,
    stage: _sg,
    defaultStage: _ds,
    onStageChange: _osc,
    onAction: _oa,
    detailSlots: _dsl,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function GuardrailFunnelContent({
  props,
  stages,
  labels,
  formatValue,
  controller,
  baseId,
  headingId,
}: {
  props: GuardrailFunnelBaseProps;
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
}) {
  const surface = props.surface ?? "clean";
  const geometry = useMemo(
    () => computeFunnelGeometry(stages, formatValue, labels),
    [formatValue, labels, stages],
  );
  const active = geometry.find((item) => item.stage.id === controller.previewStageId);

  return (
    <>
      <GuardrailStageList
        listboxId={`${baseId}-listbox`}
        headingId={headingId}
        geometry={geometry}
        selectedStageId={controller.selectedStageId}
        activeStageId={controller.activeStageId}
        formatValue={formatValue}
        onSelectStage={controller.selectStage}
        onFocusStage={controller.focusStage}
        onResetPreview={controller.resetPreview}
      />
      <GuardrailDetailPanel
        active={active}
        surface={surface}
        detailSlots={Math.max(1, props.detailSlots ?? 3)}
        defaultResolvedLabel={labels.resolved}
        formatValue={formatValue}
        canTriggerAction={Boolean(props.onAction)}
        onTriggerAction={controller.triggerAction}
      />
    </>
  );
}

function GuardrailDataRegion({
  props,
  status,
  stages,
  labels,
  formatValue,
  controller,
  baseId,
  headingId,
}: {
  props: GuardrailFunnelBaseProps;
  status: "loading" | "empty" | "error" | "success";
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      <GuardrailFunnelContent
        props={props}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
      />
    </DataState>
  );
}

function GuardrailShellBody(p: {
  props: GuardrailFunnelBaseProps;
  status: "loading" | "empty" | "error" | "success";
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
  surface: "clean" | "classic";
}) {
  const { props, status, stages, labels, formatValue, controller, baseId, headingId, surface } = p;
  return (
    <>
      <GuardrailHeader
        headingId={headingId}
        title={props.title ?? labels.title}
        agent={props.agent}
        live={props.live ?? false}
        liveLabel={labels.live}
        rangeGroupLabel={labels.rangeGroup}
        surface={surface}
        ranges={props.ranges}
        selectedRangeId={controller.selectedRangeId}
        onSelectRange={controller.selectRange}
      />
      <GuardrailDataRegion
        props={props}
        status={status}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </>
  );
}

export function GuardrailFunnel<TSource = GuardrailFunnelData>(
  props: GuardrailFunnelProps<TSource>,
) {
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const surface = props.surface ?? "clean";
  const data = useAdaptedData(props);
  const stages = data?.stages ?? [];
  const status = resolveDataStatus(props.status, !data || stages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_GUARDRAIL_FUNNEL_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? formatGuardrailCount;
  const controller = useGuardrailFunnelState(props, stages, labels);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="guardrail-funnel"
      data-surface={surface}
      data-status={status}
      className={cn(guardrailFunnelVariants, props.className)}
      {...extractSectionRest(props)}
    >
      <style>{guardrailFunnelMotion}</style>
      <GuardrailShellBody
        props={props}
        status={status}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
        surface={surface}
      />
    </section>
  );
}
