"use client";

import { cn } from "@matt-ui/utils";
import { useId, useRef, type Ref } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  ReasoningSummaryViewContext,
  type ReasoningSummaryView,
} from "./reasoning-summary.labels.js";
import { ReasoningModelsList } from "./reasoning-summary.models.js";
import { ReasoningFooterPanels } from "./reasoning-summary.panels.js";
import {
  ReasoningKindGrid,
  ReasoningStepBar,
  ReasoningSummaryHeader,
} from "./reasoning-summary.sections.js";
import {
  copyReasoningSummary,
  handleKindKeyNav,
  useEscapeDismiss,
  useReasoningSummaryState,
  useSummaryViewValue,
  type SummaryState,
} from "./reasoning-summary.state.js";
import type {
  ReasoningSummaryBaseProps,
  ReasoningSummaryData,
  ReasoningSummaryProps,
} from "./reasoning-summary.types.js";
import { reasoningSummaryStyles } from "./reasoning-summary.variants.js";

function extractSectionProps<TSource>(props: ReasoningSummaryProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    running: _r,
    estimate: _e,
    kinds: _k,
    agent: _a,
    defaultOpen: _do,
    surface: _sf,
    showMetrics: _sm,
    metricModes: _mm,
    metricMode: _m,
    defaultMetricMode: _dmm,
    onMetricModeChange: _omm,
    copyable: _cp,
    onCopySummary: _ocs,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function assignRef(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

interface SectionBlockProps {
  props: ReasoningSummaryBaseProps;
  st: SummaryState;
}

function ReasoningStepBlock({ props, st }: SectionBlockProps) {
  return (
    <div data-slot="reasoning-summary-block" className="pt-0">
      <ReasoningStepBar
        steps={st.steps}
        kinds={st.kinds}
        totalMs={st.totalMs}
        estimate={props.estimate}
        running={st.hasRunning}
        liveElapsedMs={st.liveElapsedMs}
        customKinds={props.kinds}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
      />
      <ReasoningKindGrid
        kinds={st.kinds}
        customKinds={props.kinds}
        lockedKind={st.lockedKind}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        onToggleKind={(k) => st.setLockedKind(st.lockedKind === k ? null : k)}
        onHoverKind={st.setHoverKind}
        onKeyDown={(e, idx) => handleKindKeyNav(e, idx, st.kinds.length)}
      />
    </div>
  );
}

function ReasoningSummaryContent({ props, st, baseId }: SectionBlockProps & { baseId: string }) {
  return (
    <>
      <ReasoningStepBlock props={props} st={st} />
      <ReasoningModelsList
        models={st.models}
        metricMode={st.metricMode}
        expandedModelId={st.expandedModelId}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        baseId={baseId}
        onToggleModel={(id) => st.setExpandedModelId(st.expandedModelId === id ? null : id)}
        onHoverModel={st.setHoverModel}
      />
      <ReasoningFooterPanels
        baseId={baseId}
        sources={st.sources}
        totalSourceCount={st.totalSourceCount}
        steps={st.steps}
        models={st.rawModels}
        customKinds={props.kinds}
        liveElapsedMs={st.liveElapsedMs}
        lockedKind={st.lockedKind}
        metricMode={st.metricMode}
        openPanel={st.openPanel}
        expandedStepId={st.expandedStepId}
        onTogglePanel={(p) => st.setOpenPanel(st.openPanel === p ? "none" : p)}
        onToggleStep={(id) => st.setExpandedStepId(st.expandedStepId === id ? null : id)}
      />
    </>
  );
}

function ReasoningHeaderFrame({
  props,
  st,
  view,
  ready,
}: SectionBlockProps & { view: ReasoningSummaryView; ready: boolean }) {
  return (
    <div data-slot="reasoning-summary-head-wrap" className="px-4 pt-3.5 pb-1">
      <ReasoningSummaryHeader
        agent={props.agent}
        running={ready && st.hasRunning}
        totalMs={ready ? st.totalMs : 0}
        totalTokens={st.totalTokens}
        totalCost={st.totalCost}
        showMetrics={ready && Boolean(props.showMetrics)}
        metricModes={props.metricModes}
        metricMode={st.metricMode}
        onMetricModeChange={st.setMetricMode}
        copyable={ready && Boolean(props.copyable)}
        copied={st.copied}
        onCopy={() => copyReasoningSummary(props, st, view)}
      />
    </div>
  );
}

function ReasoningLiveStatus({ st, view }: { st: SummaryState; view: ReasoningSummaryView }) {
  return (
    <p className="sr-only" aria-live="polite">
      {st.hasRunning
        ? view.labels.running
        : view.labels.done(view.format(st.totalMs, "duration", true), st.steps.length)}
    </p>
  );
}

export function ReasoningSummary<TSource = ReasoningSummaryData>(
  props: ReasoningSummaryProps<TSource>,
) {
  const baseId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const view = useSummaryViewValue(props);
  const st = useReasoningSummaryState(useAdaptedData(props), props);
  const status = resolveDataStatus(props.status, st.steps.length === 0);
  const ready = status === "success";
  useEscapeDismiss(rootRef, () => {
    st.setExpandedModelId(null);
    st.setOpenPanel("none");
    st.setLockedKind(null);
  });
  return (
    <ReasoningSummaryViewContext value={view}>
      <section
        ref={(node) => {
          rootRef.current = node;
          assignRef(props.ref, node);
        }}
        data-slot="reasoning-summary"
        data-surface={props.surface ?? "clean"}
        data-status={status}
        aria-busy={status === "loading" || undefined}
        className={cn("font-sans [&_*]:box-border", props.className)}
        {...extractSectionProps(props)}
      >
        <style>{reasoningSummaryStyles}</style>
        <ReasoningHeaderFrame props={props} st={st} view={view} ready={ready} />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={view.labels}
          className="px-4 py-6"
        >
          <ReasoningSummaryContent props={props} st={st} baseId={baseId} />
        </DataState>
        {ready && <ReasoningLiveStatus st={st} view={view} />}
      </section>
    </ReasoningSummaryViewContext>
  );
}
