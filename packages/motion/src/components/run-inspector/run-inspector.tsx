"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { type ComponentProps, useId, useMemo, useState } from "react";
import {
  computeRunMaxEnd,
  hasRunningSpan,
  projectRunSpanAtClock,
  useRunInspectorClock,
} from "./run-inspector.a-live.js";
import {
  collectAgents,
  computeRunClock,
  computeScopeMetrics,
  DEFAULT_RUN_INSPECTOR_LABELS,
  defaultFormatRiCost,
  findAgentSpan,
} from "./run-inspector.a-model.js";
import { RunInspectorSummaryCard, RunInspectorTitleBar } from "./run-inspector.c-summary.js";
import { RunInspectorTree } from "./run-inspector.f-tree.js";
import type {
  RunInspectorData,
  RunInspectorLabels,
  RunInspectorProps,
  RunInspectorSurface,
  RunSpan,
} from "./run-inspector.types.js";
import { riRootClass } from "./run-inspector.variants.js";

const pickRiSectionAttrs = (
  props: RunInspectorProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    title: _ti,
    run: _ru,
    supervisor: _sp,
    startedAt: _sa,
    now: _nw,
    live: _lv,
    loop: _lp,
    speed: _spd,
    selected: _se,
    defaultSelected: _ds,
    onSelectedChange: _osc,
    call: _ca,
    defaultCall: _dc,
    onCallChange: _occ,
    formatCost: _fc,
    maxVisibleCalls: _mvc,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function useRunInspectorControls(props: RunInspectorProps<unknown>) {
  const [innerSelected, setInnerSelected] = useState<string | null>(props.defaultSelected ?? null);
  const [innerCall, setInnerCall] = useState<string | null>(props.defaultCall ?? null);
  const [folded, setFolded] = useState(false);

  const selectedId = props.selected !== undefined ? props.selected : innerSelected;
  const openCallId = props.call !== undefined ? props.call : innerCall;

  const onPickAgent = (id: string) => {
    const next = selectedId === id ? null : id;
    if (props.selected === undefined) setInnerSelected(next);
    props.onSelectedChange?.(next);
  };
  const onToggleCall = (id: string) => {
    const next = openCallId === id ? null : id;
    if (props.call === undefined) setInnerCall(next);
    props.onCallChange?.(next);
  };
  const onCloseCall = () => {
    if (props.call === undefined) setInnerCall(null);
    props.onCallChange?.(null);
  };

  return {
    selectedId,
    openCallId,
    folded,
    toggleFold: () => setFolded((v) => !v),
    onPickAgent,
    onToggleCall,
    onCloseCall,
  };
}

interface RunInspectorBodyProps {
  run: RunSpan;
  supervisor?: RunSpan;
  title: RunInspectorProps<unknown>["title"];
  clock: number;
  surface: RunInspectorSurface;
  maxVisibleCalls: number;
  reducedMotion: boolean;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
  ctrl: ReturnType<typeof useRunInspectorControls>;
}

function RunInspectorBody(p: RunInspectorBodyProps) {
  const roots = p.supervisor ? [p.run, p.supervisor] : [p.run];
  const allAgents = collectAgents(roots);
  const runningCount = allAgents.filter((a) => a.status === "running").length;
  const wholeTotals = computeScopeMetrics(roots, p.clock);
  const selectedAgent = findAgentSpan(roots, p.ctrl.selectedId);
  const scopeTotals = selectedAgent ? computeScopeMetrics([selectedAgent], p.clock) : wholeTotals;

  return (
    <div className="flex flex-col">
      <RunInspectorTitleBar
        title={p.title ?? p.run.task ?? p.run.name}
        agentCount={allAgents.length}
        runningCount={runningCount}
        totalCost={p.formatCost(wholeTotals.cost)}
        labels={p.labels}
      />
      <RunInspectorSummaryCard
        scopeLabel={selectedAgent ? selectedAgent.name : p.labels.wholeRunLabel}
        totals={scopeTotals}
        surface={p.surface}
        formatCost={p.formatCost}
        labels={p.labels}
      />
      <RunInspectorTree
        run={p.run}
        supervisor={p.supervisor}
        surface={p.surface}
        selectedId={p.ctrl.selectedId}
        openCallId={p.ctrl.openCallId}
        clock={p.clock}
        maxVisibleCalls={p.maxVisibleCalls}
        reducedMotion={p.reducedMotion}
        folded={p.ctrl.folded}
        onToggleFold={p.ctrl.toggleFold}
        formatCost={p.formatCost}
        labels={p.labels}
        onPickAgent={p.ctrl.onPickAgent}
        onToggleCall={p.ctrl.onToggleCall}
        onCloseCall={p.ctrl.onCloseCall}
      />
    </div>
  );
}

function resolveProjectedRun(
  run: RunSpan | undefined,
  supervisor: RunSpan | undefined,
  clock: number,
  maxClock: number,
  projectLive: boolean,
) {
  if (!run || !projectLive) return { run, supervisor };
  return {
    run: projectRunSpanAtClock(run, clock, maxClock) ?? run,
    supervisor: supervisor
      ? (projectRunSpanAtClock(supervisor, clock, maxClock) ?? undefined)
      : undefined,
  };
}

const resolveRiRoots = (rawRun?: RunSpan, rawSup?: RunSpan): RunSpan[] =>
  rawRun ? (rawSup ? [rawRun, rawSup] : [rawRun]) : [];

function resolveRiClockConfig(
  roots: readonly RunSpan[],
  explicitNow: number | undefined,
  live: boolean | undefined,
  reducedMotion: boolean,
) {
  const maxClock = computeRunMaxEnd(roots);
  const autoTick = explicitNow === undefined && hasRunningSpan(roots);
  const enabled = Boolean(live || autoTick) && !reducedMotion && roots.length > 0;
  const initialClock = live ? Math.min(maxClock, 11_500) : computeRunClock(roots, explicitNow);
  return { maxClock, enabled, initialClock };
}

const resolveRiDataInputs = (
  props: RunInspectorProps<unknown>,
  adapted: RunInspectorData | undefined,
) => ({
  rawRun: props.run ?? adapted?.run,
  rawSup: props.supervisor ?? adapted?.supervisor,
  title: props.title ?? adapted?.title,
  explicitNow: props.now ?? adapted?.now,
});

const resolveRiOptions = (props: RunInspectorProps<unknown>) => ({
  loop: props.loop ?? Boolean(props.live),
  speed: props.speed ?? 1,
  surface: props.surface ?? ("clean" as const),
});

function useRunInspectorModel<TSource>(props: RunInspectorProps<TSource>) {
  const raw = props as RunInspectorProps<unknown>;
  const input = resolveRiDataInputs(raw, useAdaptedData<RunInspectorData, TSource>(props));
  const opts = resolveRiOptions(raw);
  const roots = useMemo(
    () => resolveRiRoots(input.rawRun, input.rawSup),
    [input.rawRun, input.rawSup],
  );
  const reducedMotion = Boolean(useReducedMotion());
  const ctrl = useRunInspectorControls(raw);
  const cfg = resolveRiClockConfig(roots, input.explicitNow, props.live, reducedMotion);
  const clock = useRunInspectorClock({
    enabled: cfg.enabled,
    paused: ctrl.openCallId !== null,
    initialClock: cfg.initialClock,
    maxClock: cfg.maxClock,
    loop: opts.loop,
    speed: opts.speed,
  });
  const projected = resolveProjectedRun(
    input.rawRun,
    input.rawSup,
    clock,
    cfg.maxClock,
    Boolean(props.live) && !reducedMotion,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_RUN_INSPECTOR_LABELS, ...props.labels }),
    [props.labels],
  );

  return {
    ...projected,
    title: input.title,
    clock,
    surface: opts.surface,
    reducedMotion,
    labels,
    ctrl,
  };
}

export function RunInspector<TSource = RunInspectorData>(props: RunInspectorProps<TSource>) {
  const sectionId = useId();
  const m = useRunInspectorModel(props);

  return (
    <section
      aria-label={props.label ?? `${m.labels.regionLabel} ${sectionId}`}
      data-surface={m.surface}
      className={riRootClass(props.className)}
      {...pickRiSectionAttrs(props as RunInspectorProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, !m.run)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={5}
        className="w-full"
      >
        {m.run ? (
          <RunInspectorBody
            run={m.run}
            supervisor={m.supervisor}
            title={m.title}
            clock={m.clock}
            surface={m.surface}
            maxVisibleCalls={props.maxVisibleCalls ?? 4}
            reducedMotion={m.reducedMotion}
            formatCost={props.formatCost ?? defaultFormatRiCost}
            labels={m.labels}
            ctrl={m.ctrl}
          />
        ) : null}
      </DataState>
    </section>
  );
}
