"use client";

import { cn } from "@matt-ui/utils";
import { type CSSProperties, useId } from "react";
import { RateLimitChart } from "./rate-limit-planner.chart.js";
import {
  buildBadgeLabel,
  RateLimitPlannerFooter,
  RateLimitPlannerHeader,
} from "./rate-limit-planner.chrome.js";
import { RateLimitControlsBar } from "./rate-limit-planner.controls.js";
import { RateLimitLanes } from "./rate-limit-planner.lanes.js";
import { useRateLimitPlannerState } from "./rate-limit-planner.state.js";
import type { RateLimitPlannerProps } from "./rate-limit-planner.types.js";
import { rateLimitPlannerStyles } from "./rate-limit-planner.variants.js";

function extractSectionProps(props: RateLimitPlannerProps) {
  const {
    runs: _r,
    defaultRuns: _dr,
    onRunsChange: _orc,
    limit: _l,
    buffer: _b,
    startHour: _sh,
    checkpoint: _cp,
    now: _n,
    actual: _a,
    today: _td,
    defaultToday: _dt,
    onTodayChange: _otc,
    showDayToggle: _sdt,
    selected: _s,
    onSelectedChange: _osc,
    title: _t,
    surface: _sf,
    metrics: _m,
    activeMetric: _am,
    defaultMetric: _dm,
    onActiveMetricChange: _oamc,
    pools: _p,
    activePool: _ap,
    defaultPool: _dp,
    onActivePoolChange: _oapc,
    blackoutWindows: _bw,
    limitSchedule: _ls,
    pinnable: _pin,
    capacityScales: _cs,
    capacityScale: _c,
    defaultCapacityScale: _dcs,
    onCapacityScaleChange: _ocsc,
    costPerMillionTokens: _cost,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

type PlannerState = ReturnType<typeof useRateLimitPlannerState>;

function RateLimitPlannerBody({
  props,
  st,
  verdictId,
}: {
  props: RateLimitPlannerProps;
  st: PlannerState;
  verdictId: string;
}) {
  return (
    <div data-slot="rate-limit-planner-body">
      <RateLimitChart
        profile={st.profile}
        buffer={st.buffer}
        startHour={st.startHour}
        now={props.now}
        checkpoint={props.checkpoint}
        previewTotal={st.previewProfile?.total ?? null}
      />
      <RateLimitLanes
        runLayouts={st.profile.runLayouts}
        previewLayouts={st.previewProfile?.runLayouts ?? null}
        selectedId={st.selectedId}
        editingId={st.editingId}
        metric={st.view.activeMetric}
        startHour={st.startHour}
        now={props.now}
        checkpoint={props.checkpoint}
        verdictId={verdictId}
        pinnable={Boolean(props.pinnable)}
        pools={props.pools}
        metrics={props.metrics}
        onSelect={st.selectRun}
        onPatchRun={(id, patch) => st.patchRun(id, patch)}
        onSetEditing={st.setEditingId}
        onRemoveRun={st.removeRun}
        onAddRun={st.addRun}
      />
    </div>
  );
}

function RateLimitPlannerTop({ props, st }: { props: RateLimitPlannerProps; st: PlannerState }) {
  const badgeText = buildBadgeLabel(
    st.profile.status,
    st.profile.peakRatio,
    st.profile.overflowWindows[0],
    st.startHour,
  );
  return (
    <>
      <RateLimitPlannerHeader
        title={props.title ?? "限流排期"}
        runCount={st.activeRuns.length}
        totalTokens={st.profile.totalTokens}
        baseLimit={st.profile.baseLimit}
        metric={st.view.activeMetric}
        avgUtilization={st.profile.avgUtilization}
        costPerMillionTokens={props.costPerMillionTokens}
        status={st.profile.status}
        badgeText={badgeText}
        hasMovable={st.profile.runLayouts.some((item) => !item.locked)}
        canUndo={st.canUndo}
        onUndo={st.undo}
        onSpreadOut={st.spreadOut}
        onPreviewSpread={(on) => st.setPreviewMode(on ? "spread" : null)}
      />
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
      />
    </>
  );
}

function RateLimitPlannerInner({
  props,
  st,
  verdictId,
}: {
  props: RateLimitPlannerProps;
  st: PlannerState;
  verdictId: string;
}) {
  return (
    <>
      <RateLimitPlannerTop props={props} st={st} />
      <RateLimitPlannerBody props={props} st={st} verdictId={verdictId} />
      <RateLimitPlannerFooter
        verdictId={verdictId}
        text={st.verdict.text}
        fixRunId={st.verdict.fixRunId}
        fixStart={st.verdict.fixStart}
        altPoolId={st.verdict.altPoolId}
        altPoolLabel={st.verdict.altPoolLabel}
        onApplyFix={(id, start) => st.patchRun(id, { start }, { animate: true, saveUndo: true })}
        onSwitchPool={(id, pool) => st.patchRun(id, { pool }, { animate: true, saveUndo: true })}
        onPreviewFix={(on) => st.setPreviewMode(on ? "fix" : null)}
        onPreviewPool={(on) => st.setPreviewMode(on ? "pool" : null)}
      />
    </>
  );
}

export function RateLimitPlanner(props: RateLimitPlannerProps) {
  const verdictId = useId();
  const st = useRateLimitPlannerState(props);
  const selColor = st.profile.runLayouts.find((item) => item.run.id === st.selectedId)?.color;

  return (
    <section
      data-slot="rate-limit-planner"
      data-surface={props.surface ?? "clean"}
      data-gliding={st.gliding ? "true" : undefined}
      style={{ "--rlp-accent": selColor ?? "#0190fe" } as CSSProperties}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{rateLimitPlannerStyles}</style>
      <RateLimitPlannerInner props={props} st={st} verdictId={verdictId} />
    </section>
  );
}
