"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { type ComponentProps, useId, useMemo, useState } from "react";
import {
  projectWmAgentAtClock,
  projectWmRunsAtClock,
  resolveWmLiveControl,
  useWorkflowLiveClock,
} from "./workflow-monitor.a-live.js";
import { DEFAULT_WORKFLOW_MONITOR_LABELS } from "./workflow-monitor.a-model.js";
import { WmBrowserStage } from "./workflow-monitor.b-browser.js";
import { WmTimelineSection } from "./workflow-monitor.c-timeline.js";
import type {
  MonitorAgentConfig,
  MonitorControlMode,
  MonitorPageRun,
  MonitorStageFrame,
  WorkflowMonitorData,
  WorkflowMonitorLabels,
  WorkflowMonitorProps,
} from "./workflow-monitor.types.js";
import { wmRootClass } from "./workflow-monitor.variants.js";

const pickWmSectionAttrs = (
  props: WorkflowMonitorProps<unknown>,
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
    agent: _ag,
    runs: _rn,
    frames: _fm,
    from: _fr,
    to: _to,
    now: _nw,
    live: _lv,
    loop: _lp,
    speed: _sp,
    control: _ct,
    defaultControl: _dct,
    onControlChange: _occ,
    selectedRunId: _sri,
    defaultSelectedRunId: _dsri,
    onOpen: _oo,
    onShift: _os,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const mergeWmLabels = (overrides?: Partial<WorkflowMonitorLabels>): WorkflowMonitorLabels => ({
  ...DEFAULT_WORKFLOW_MONITOR_LABELS,
  ...overrides,
  phaseLabels: {
    ...DEFAULT_WORKFLOW_MONITOR_LABELS.phaseLabels,
    ...overrides?.phaseLabels,
  },
});

function useWorkflowMonitorControls(
  props: WorkflowMonitorProps<unknown>,
  agent?: MonitorAgentConfig,
) {
  const [innerControl, setInnerControl] = useState<MonitorControlMode>(
    props.defaultControl ?? agent?.control ?? "working",
  );
  const [innerRunId, setInnerRunId] = useState<string | null>(props.defaultSelectedRunId ?? null);

  const control = props.control ?? innerControl;
  const selectedRunId = props.selectedRunId !== undefined ? props.selectedRunId : innerRunId;

  const toggleControl = () => {
    const next: MonitorControlMode = control === "you" ? "working" : "you";
    if (props.control === undefined) setInnerControl(next);
    props.onControlChange?.(next);
  };
  const selectRun = (id: string) => {
    const next = selectedRunId === id ? null : id;
    if (props.selectedRunId === undefined) setInnerRunId(next);
    if (next) props.onOpen?.(next);
  };
  const closeRun = () => {
    if (props.selectedRunId === undefined) setInnerRunId(null);
  };

  return { control, selectedRunId, toggleControl, selectRun, closeRun };
}

interface ResolvedWmBundle {
  title?: string;
  agent?: MonitorAgentConfig;
  runs: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from: number;
  to: number;
  now: number;
  hasExplicitNow: boolean;
}

const resolveWmWindow = (
  props: WorkflowMonitorProps<unknown>,
  adapted: WorkflowMonitorData | undefined,
) => {
  const from = props.from ?? adapted?.from ?? 0;
  const to = props.to ?? adapted?.to ?? from + 13_000;
  const explicitNow = props.now ?? adapted?.now;
  return {
    from,
    to,
    now: explicitNow ?? Math.round((from + to) / 2),
    hasExplicitNow: explicitNow !== undefined,
  };
};

const resolveWmBundle = (
  props: WorkflowMonitorProps<unknown>,
  adapted: WorkflowMonitorData | undefined,
): ResolvedWmBundle => ({
  title: props.title ?? adapted?.title,
  agent: props.agent ?? adapted?.agent,
  runs: props.runs ?? adapted?.runs ?? [],
  frames: props.frames ?? adapted?.frames,
  ...resolveWmWindow(props, adapted),
});

function projectWmDisplay(
  bundle: ResolvedWmBundle,
  liveClock: number,
  control: MonitorControlMode,
  liveActive: boolean,
) {
  const activeClock = liveActive ? liveClock : bundle.now;
  return {
    activeClock,
    displayRuns: liveActive ? projectWmRunsAtClock(bundle.runs, activeClock) : bundle.runs,
    displayAgent: liveActive
      ? projectWmAgentAtClock(bundle.agent, bundle.frames, activeClock)
      : bundle.agent,
    displayControl: resolveWmLiveControl(control, bundle.runs, activeClock, liveActive),
  };
}

function useWorkflowMonitorModel<TSource>(props: WorkflowMonitorProps<TSource>) {
  const raw = props as WorkflowMonitorProps<unknown>;
  const bundle = resolveWmBundle(raw, useAdaptedData<WorkflowMonitorData, TSource>(props));
  const labels = useMemo(() => mergeWmLabels(props.labels), [props.labels]);
  const ctrl = useWorkflowMonitorControls(raw, bundle.agent);
  const reducedMotion = Boolean(useReducedMotion());
  const liveActive = Boolean(props.live || !bundle.hasExplicitNow) && !reducedMotion;
  const initialNow = props.live ? Math.min(bundle.to, bundle.from + 2_200) : bundle.now;
  const liveClock = useWorkflowLiveClock({
    enabled: liveActive,
    paused: ctrl.control === "you" || ctrl.selectedRunId !== null,
    from: bundle.from,
    to: bundle.to,
    initialNow,
    loop: props.loop ?? Boolean(props.live),
    speed: props.speed ?? 1,
  });

  return {
    bundle,
    labels,
    ctrl,
    reducedMotion,
    surface: props.surface ?? "clean",
    isEmpty: !bundle.agent && bundle.runs.length === 0,
    ...projectWmDisplay(bundle, liveClock, ctrl.control, liveActive),
  };
}

function WorkflowMonitorContent({
  m,
  onShift,
}: {
  m: ReturnType<typeof useWorkflowMonitorModel<unknown>>;
  onShift?: (dir: -1 | 1) => void;
}) {
  return (
    <>
      {m.displayAgent ? (
        <WmBrowserStage
          agent={m.displayAgent}
          control={m.displayControl}
          reducedMotion={m.reducedMotion}
          labels={m.labels}
          onToggleControl={m.ctrl.toggleControl}
        />
      ) : null}
      {m.bundle.runs.length > 0 ? (
        <WmTimelineSection
          runs={m.displayRuns}
          from={m.bundle.from}
          to={m.bundle.to}
          now={m.activeClock}
          control={m.displayControl}
          selectedRunId={m.ctrl.selectedRunId}
          reducedMotion={m.reducedMotion}
          labels={m.labels}
          onSelectRun={m.ctrl.selectRun}
          onCloseRun={m.ctrl.closeRun}
          onShift={onShift}
        />
      ) : null}
    </>
  );
}

export function WorkflowMonitor<TSource = WorkflowMonitorData>(
  props: WorkflowMonitorProps<TSource>,
) {
  const sectionId = useId();
  const m = useWorkflowMonitorModel(props);

  return (
    <section
      aria-label={props.label ?? `${m.bundle.title ?? m.labels.regionLabel} ${sectionId}`}
      data-surface={m.surface}
      className={wmRootClass(m.surface, props.className)}
      {...pickWmSectionAttrs(props as WorkflowMonitorProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, m.isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={5}
        className="w-full"
      >
        <WorkflowMonitorContent m={m} onShift={props.onShift} />
      </DataState>
    </section>
  );
}
