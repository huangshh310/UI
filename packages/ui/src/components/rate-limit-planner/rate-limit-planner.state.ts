"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  allocateNextRunId,
  computePlannerDerived,
  createDefaultRun,
  type PreviewMode,
} from "./rate-limit-planner.derived.js";
import { listEnabledMetrics } from "./rate-limit-planner.metrics.js";
import { spreadOutRuns } from "./rate-limit-planner.schedule.js";
import type {
  PlannedRun,
  RateLimitMetric,
  RateLimitPlannerBaseProps,
  RateLimitPlannerData,
  RateLimitPlannerLabels,
} from "./rate-limit-planner.types.js";

const EMPTY_PLAN: RateLimitPlannerData = { runs: [], limit: 100_000 };

function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
}

function useGlideFlag() {
  const [gliding, setGliding] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setGliding(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setGliding(false), 750);
  };
  return { gliding, trigger };
}

function resolveViewDefaults(props: RateLimitPlannerBaseProps, plan: RateLimitPlannerData) {
  const firstPool = plan.pools?.[0]?.id ?? "";
  return {
    today: props.defaultToday ?? ("weekdays" as const),
    metric: props.defaultMetric ?? listEnabledMetrics(plan.metrics)[0] ?? ("tpm" as const),
    pool: props.defaultPool ?? firstPool,
    firstPool,
    scale: props.defaultCapacityScale ?? 1,
  };
}

function usePlannerViewState(props: RateLimitPlannerBaseProps, plan: RateLimitPlannerData) {
  const defs = resolveViewDefaults(props, plan);
  const [today, setToday] = useControllable(props.today, defs.today, props.onTodayChange);
  const [activeMetric, setMetric] = useControllable<RateLimitMetric>(
    props.activeMetric,
    defs.metric,
    props.onActiveMetricChange,
  );
  const [rawPool, setPool] = useControllable(props.activePool, defs.pool, props.onActivePoolChange);
  const [capacityScale, setScale] = useControllable(
    props.capacityScale,
    defs.scale,
    props.onCapacityScaleChange,
  );
  const activePoolId = defs.firstPool ? rawPool || defs.firstPool : null;
  return {
    today,
    setToday,
    activeMetric,
    setMetric,
    activePoolId,
    setPool,
    capacityScale,
    setScale,
  };
}

interface CommitOpts {
  animate?: boolean;
  saveUndo?: boolean;
}

interface MutatorArgs {
  allRuns: PlannedRun[];
  derived: ReturnType<typeof computePlannerDerived>;
  editingId: string | null;
  undoSnapshot: PlannedRun[] | null;
  now?: number;
  activePoolId: string | null;
  newRunName: string;
  commitRuns: (next: PlannedRun[], opts?: CommitOpts) => void;
  selectRun: (id: string) => void;
  setEditingId: (id: string | null) => void;
}

function buildMutators(args: MutatorArgs) {
  const {
    allRuns,
    derived,
    editingId,
    undoSnapshot,
    now,
    activePoolId,
    newRunName,
    commitRuns,
    selectRun,
    setEditingId,
  } = args;
  return {
    undo: () => undoSnapshot && commitRuns(undoSnapshot, { animate: true }),
    patchRun: (id: string, patch: Partial<PlannedRun>, opts?: CommitOpts) =>
      commitRuns(
        allRuns.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        opts,
      ),
    removeRun: (id: string) => {
      if (editingId === id) setEditingId(null);
      commitRuns(allRuns.filter((item) => item.id !== id));
    },
    addRun: () => {
      const id = allocateNextRunId(allRuns);
      const created = createDefaultRun(
        id,
        newRunName,
        derived.poolLimit,
        derived.startHour,
        now,
        activePoolId,
      );
      commitRuns([...allRuns, created], { animate: true });
      selectRun(id);
      setEditingId(id);
    },
    spreadOut: () => {
      const map = new Map(spreadOutRuns(derived.activeRuns, derived.ctx).map((r) => [r.id, r]));
      commitRuns(
        allRuns.map((r) => map.get(r.id) ?? r),
        { animate: true, saveUndo: true },
      );
    },
  };
}

function useLocalPlannerDraft(
  dataRuns: readonly PlannedRun[] | undefined,
  defaultSelected?: string,
) {
  const [internalRuns, setInternalRuns] = useState<PlannedRun[]>(() => [...(dataRuns ?? [])]);
  const [prevDataRuns, setPrevDataRuns] = useState(dataRuns);
  if (dataRuns !== prevDataRuns) {
    setPrevDataRuns(dataRuns);
    setInternalRuns([...(dataRuns ?? [])]);
  }
  const [internalSel, setInternalSel] = useState<string | null>(defaultSelected ?? null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<PlannedRun[] | null>(null);
  const [previewMode, setPreviewMode] = useState<PreviewMode>(null);
  return {
    internalRuns,
    setInternalRuns,
    internalSel,
    setInternalSel,
    editingId,
    setEditingId,
    undoSnapshot,
    setUndoSnapshot,
    previewMode,
    setPreviewMode,
  };
}

function useDerivedPlan(args: {
  plan: RateLimitPlannerData;
  allRuns: readonly PlannedRun[];
  selected?: string;
  palette?: readonly string[];
  view: ReturnType<typeof usePlannerViewState>;
  draft: ReturnType<typeof useLocalPlannerDraft>;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  const { plan, allRuns, selected, palette, view, draft, labels, formatValue } = args;
  return useMemo(
    () =>
      computePlannerDerived({
        plan,
        allRuns,
        selected,
        palette,
        today: view.today,
        activeMetric: view.activeMetric,
        activePoolId: view.activePoolId,
        capacityScale: view.capacityScale,
        internalSel: draft.internalSel,
        previewMode: draft.previewMode,
        labels,
        formatValue,
      }),
    [
      plan,
      allRuns,
      selected,
      palette,
      view.today,
      view.activeMetric,
      view.activePoolId,
      view.capacityScale,
      draft.internalSel,
      draft.previewMode,
      labels,
      formatValue,
    ],
  );
}

function buildPlannerActions(args: {
  props: RateLimitPlannerBaseProps;
  plan: RateLimitPlannerData;
  allRuns: PlannedRun[];
  derived: ReturnType<typeof computePlannerDerived>;
  view: ReturnType<typeof usePlannerViewState>;
  draft: ReturnType<typeof useLocalPlannerDraft>;
  glide: ReturnType<typeof useGlideFlag>;
  newRunName: string;
}) {
  const { props, plan, allRuns, derived, view, draft, glide, newRunName } = args;
  const commitRuns = (next: PlannedRun[], opts?: CommitOpts) => {
    draft.setPreviewMode(null);
    draft.setUndoSnapshot(opts?.saveUndo ? allRuns.map((r) => ({ ...r })) : null);
    if (opts?.animate) glide.trigger();
    if (props.runs === undefined) draft.setInternalRuns(next);
    props.onRunsChange?.(next);
  };
  const selectRun = (id: string) => {
    if (props.selected === undefined) draft.setInternalSel(id);
    props.onSelectedChange?.(id);
  };
  const mutators = buildMutators({
    allRuns,
    derived,
    editingId: draft.editingId,
    undoSnapshot: draft.undoSnapshot,
    now: plan.now,
    activePoolId: view.activePoolId,
    newRunName,
    commitRuns,
    selectRun,
    setEditingId: draft.setEditingId,
  });
  return { ...mutators, selectRun };
}

export function useRateLimitPlannerState(
  props: RateLimitPlannerBaseProps,
  adaptedData: RateLimitPlannerData | undefined,
  labels: RateLimitPlannerLabels,
  formatValue: (value: number) => string,
) {
  const plan = adaptedData ?? EMPTY_PLAN;
  const view = usePlannerViewState(props, plan);
  const draft = useLocalPlannerDraft(adaptedData?.runs, props.defaultSelected);
  const glide = useGlideFlag();
  const allRuns = useMemo(
    () => (props.runs !== undefined ? [...props.runs] : draft.internalRuns),
    [props.runs, draft.internalRuns],
  );
  const derived = useDerivedPlan({
    plan,
    allRuns,
    selected: props.selected,
    palette: props.palette,
    view,
    draft,
    labels,
    formatValue,
  });
  const actions = buildPlannerActions({
    props,
    plan,
    allRuns,
    derived,
    view,
    draft,
    glide,
    newRunName: labels.newRunName,
  });
  const hasDaySpecific = allRuns.some((r) => r.days && r.days !== "daily");
  return {
    plan,
    ...derived,
    ...actions,
    ...draft,
    view,
    gliding: glide.gliding,
    canUndo: draft.undoSnapshot !== null,
    showDayToggle: Boolean(props.showDayToggle || hasDaySpecific),
  };
}
