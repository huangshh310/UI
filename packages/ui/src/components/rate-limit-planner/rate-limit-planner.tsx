"use client";

import { cn } from "@matt-ui/utils";
import { type CSSProperties, useId, useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { RateLimitChart } from "./rate-limit-planner.chart.js";
import {
  buildBadgeLabel,
  RateLimitPlannerFooter,
  RateLimitPlannerHeader,
} from "./rate-limit-planner.chrome.js";
import { RateLimitControlsBar } from "./rate-limit-planner.controls.js";
import {
  defaultFormatPlannerValue,
  mergeRateLimitPlannerLabels,
} from "./rate-limit-planner.labels.js";
import { RateLimitLanes } from "./rate-limit-planner.lanes.js";
import { useRateLimitPlannerState } from "./rate-limit-planner.state.js";
import type {
  RateLimitPlannerBaseProps,
  RateLimitPlannerData,
  RateLimitPlannerLabels,
  RateLimitPlannerProps,
} from "./rate-limit-planner.types.js";
import { rateLimitPlannerStyles } from "./rate-limit-planner.variants.js";

function extractSectionProps<TSource>(props: RateLimitPlannerProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    runs: _r,
    onRunsChange: _orc,
    title: _t,
    surface: _sf,
    palette: _pal,
    formatValue: _fv,
    labels: _lab,
    today: _td,
    defaultToday: _dt,
    onTodayChange: _otc,
    showDayToggle: _sdt,
    selected: _s,
    defaultSelected: _ds,
    onSelectedChange: _osc,
    activeMetric: _am,
    defaultMetric: _dm,
    onActiveMetricChange: _oamc,
    activePool: _ap,
    defaultPool: _dp,
    onActivePoolChange: _oapc,
    pinnable: _pin,
    capacityScales: _cs,
    capacityScale: _c,
    defaultCapacityScale: _dcs,
    onCapacityScaleChange: _ocsc,
    className: _cn,
    style: _st,
    ...rest
  } = props;
  return rest;
}

type PlannerState = ReturnType<typeof useRateLimitPlannerState>;

function RateLimitPlannerBody({
  props,
  st,
  verdictId,
  labels,
  formatValue,
}: {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <div data-slot="rate-limit-planner-body">
      <RateLimitChart
        profile={st.profile}
        buffer={st.buffer}
        startHour={st.startHour}
        now={st.plan.now}
        checkpoint={st.plan.checkpoint}
        previewTotal={st.previewProfile?.total ?? null}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitLanes
        runLayouts={st.profile.runLayouts}
        previewLayouts={st.previewProfile?.runLayouts ?? null}
        selectedId={st.selectedId}
        editingId={st.editingId}
        metric={st.view.activeMetric}
        startHour={st.startHour}
        now={st.plan.now}
        checkpoint={st.plan.checkpoint}
        verdictId={verdictId}
        pinnable={Boolean(props.pinnable)}
        pools={st.plan.pools}
        metrics={st.plan.metrics}
        labels={labels}
        formatValue={formatValue}
        onSelect={st.selectRun}
        onPatchRun={(id, patch) => st.patchRun(id, patch)}
        onSetEditing={st.setEditingId}
        onRemoveRun={st.removeRun}
        onAddRun={st.addRun}
      />
    </div>
  );
}

function RateLimitPlannerTop({
  props,
  st,
  status,
  titleId,
  labels,
  formatValue,
}: {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  status: DataStatus;
  titleId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  const isSuccess = status === "success";
  const badgeText = buildBadgeLabel(
    st.profile.status,
    st.profile.peakRatio,
    st.profile.overflowWindows[0],
    st.startHour,
    labels,
  );
  return (
    <RateLimitPlannerHeader
      titleId={titleId}
      title={props.title ?? labels.defaultTitle}
      showMetrics={isSuccess}
      runCount={st.activeRuns.length}
      totalTokens={st.profile.totalTokens}
      baseLimit={st.profile.baseLimit}
      metric={st.view.activeMetric}
      avgUtilization={st.profile.avgUtilization}
      costPerMillionTokens={st.plan.costPerMillionTokens}
      status={st.profile.status}
      badgeText={badgeText}
      hasMovable={st.profile.runLayouts.some((item) => !item.locked)}
      canUndo={st.canUndo}
      labels={labels}
      formatValue={formatValue}
      onUndo={st.undo}
      onSpreadOut={st.spreadOut}
      onPreviewSpread={(on) => st.setPreviewMode(on ? "spread" : null)}
    />
  );
}

interface ContentProps {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function RateLimitPlannerContent({ props, st, verdictId, labels, formatValue }: ContentProps) {
  return (
    <>
      <RateLimitControlsBar
        poolTabs={st.tabs.poolTabs}
        activePoolId={st.view.activePoolId}
        onSelectPool={st.view.setPool}
        metricTabs={st.tabs.metricTabs}
        activeMetric={st.view.activeMetric}
        onSelectMetric={st.view.setMetric}
        showDayToggle={st.showDayToggle}
        today={st.view.today}
        onSelectToday={st.view.setToday}
        capacityScales={props.capacityScales}
        capacityScale={st.view.capacityScale}
        onSelectScale={st.view.setScale}
        labels={labels}
      />
      <RateLimitPlannerBody
        props={props}
        st={st}
        verdictId={verdictId}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitPlannerFooter
        verdictId={verdictId}
        text={st.verdict.text}
        fixRunId={st.verdict.fixRunId}
        fixStart={st.verdict.fixStart}
        altPoolId={st.verdict.altPoolId}
        altPoolLabel={st.verdict.altPoolLabel}
        labels={labels}
        onApplyFix={(id, start) => st.patchRun(id, { start }, { animate: true, saveUndo: true })}
        onSwitchPool={(id, pool) => st.patchRun(id, { pool }, { animate: true, saveUndo: true })}
        onPreviewFix={(on) => st.setPreviewMode(on ? "fix" : null)}
        onPreviewPool={(on) => st.setPreviewMode(on ? "pool" : null)}
      />
    </>
  );
}

function RateLimitPlannerDataRegion(props: ContentProps & { status: DataStatus }) {
  const { props: rootProps, status, labels } = props;
  return (
    <DataState
      status={status}
      error={rootProps.error}
      onRetry={rootProps.onRetry}
      loadingState={rootProps.loadingState}
      emptyState={rootProps.emptyState}
      errorState={rootProps.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-[240px]"
    >
      <RateLimitPlannerContent {...props} />
    </DataState>
  );
}

export function RateLimitPlanner<TSource = RateLimitPlannerData>(
  props: RateLimitPlannerProps<TSource>,
) {
  const adaptedData = useAdaptedData(props);
  const status = resolveDataStatus(props.status, adaptedData === undefined);
  const labels = useMemo(() => mergeRateLimitPlannerLabels(props.labels), [props.labels]);
  const formatValue = props.formatValue ?? defaultFormatPlannerValue;
  const titleId = useId();
  const verdictId = useId();
  const st = useRateLimitPlannerState(props, adaptedData, labels, formatValue);
  const selColor = st.profile.runLayouts.find((item) => item.run.id === st.selectedId)?.color;

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="rate-limit-planner"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-gliding={st.gliding ? "true" : undefined}
      style={{ "--rlp-accent": selColor ?? "var(--ui-signal)", ...props.style } as CSSProperties}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{rateLimitPlannerStyles}</style>
      <RateLimitPlannerTop
        props={props}
        st={st}
        status={status}
        titleId={titleId}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitPlannerDataRegion
        props={props}
        st={st}
        status={status}
        verdictId={verdictId}
        labels={labels}
        formatValue={formatValue}
      />
    </section>
  );
}
