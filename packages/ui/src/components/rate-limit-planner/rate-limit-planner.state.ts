"use client";

import { useEffect, useRef, useState } from "react";
import { computePlannerDerived, type PreviewMode } from "./rate-limit-planner.derived.js";
import { fromWindowRel, toWindowRel } from "./rate-limit-planner.math.js";
import { listEnabledMetrics } from "./rate-limit-planner.metrics.js";
import { spreadOutRuns } from "./rate-limit-planner.schedule.js";
import type {
  PlannedRun,
  RateLimitMetric,
  RateLimitPlannerProps,
} from "./rate-limit-planner.types.js";

function allocateNextRunId(runs: readonly PlannedRun[]): string {
  const used = new Set(runs.map((r) => r.id));
  let seq = 1;
  while (used.has(`run-${seq}`)) seq += 1;
  return `run-${seq}`;
}

function createDefaultRun(
  id: string,
  limit: number,
  startHour: number,
  now: number | undefined,
  poolId: string | null,
): PlannedRun {
  const start =
    now !== undefined
      ? fromWindowRel(toWindowRel(now, startHour), startHour)
      : startHour * 60 + 180;
  return {
    id,
    name: "新任务",
    start,
    peak: Math.max(10_000, Math.round(limit * 0.5)),
    rise: 30,
    halfLife: 45,
    ...(poolId ? { pool: poolId } : {}),
  };
}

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

function resolveViewDefaults(props: RateLimitPlannerProps) {
  const firstPool = props.pools?.[0]?.id ?? "";
  return {
    today: props.defaultToday ?? ("weekdays" as const),
    metric: props.defaultMetric ?? listEnabledMetrics(props.metrics)[0] ?? ("tpm" as const),
    pool: props.defaultPool ?? firstPool,
    firstPool,
    scale: props.defaultCapacityScale ?? 1,
  };
}

function usePlannerViewState(props: RateLimitPlannerProps) {
  const defs = resolveViewDefaults(props);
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
      const created = createDefaultRun(id, derived.poolLimit, derived.startHour, now, activePoolId);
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

function useLocalPlannerDraft(defaultRuns?: readonly PlannedRun[]) {
  const [internalRuns, setInternalRuns] = useState<PlannedRun[]>(() => [...(defaultRuns ?? [])]);
  const [internalSel, setInternalSel] = useState<string | null>(null);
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

export function useRateLimitPlannerState(props: RateLimitPlannerProps) {
  const view = usePlannerViewState(props);
  const draft = useLocalPlannerDraft(props.defaultRuns);
  const glide = useGlideFlag();
  const allRuns = props.runs ? [...props.runs] : draft.internalRuns;
  const derived = computePlannerDerived({
    props,
    allRuns,
    today: view.today,
    activeMetric: view.activeMetric,
    activePoolId: view.activePoolId,
    capacityScale: view.capacityScale,
    internalSel: draft.internalSel,
    previewMode: draft.previewMode,
  });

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
    now: props.now,
    activePoolId: view.activePoolId,
    commitRuns,
    selectRun,
    setEditingId: draft.setEditingId,
  });
  return {
    ...derived,
    ...mutators,
    ...draft,
    view,
    gliding: glide.gliding,
    canUndo: draft.undoSnapshot !== null,
    showDayToggle: Boolean(
      props.showDayToggle || allRuns.some((r) => r.days && r.days !== "daily"),
    ),
    selectRun,
  };
}
