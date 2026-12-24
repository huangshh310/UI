"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildExpandedList,
  buildTrailClockKey,
  countCompletedSteps,
  createInitialOverrides,
  DEFAULT_AGENT_TRAIL_LABELS,
  hasRunningLiveStep,
  isStepExpanded,
  omitAgentTrailProps,
} from "./agent-trail.a-model.js";
import { TrailHeader } from "./agent-trail.b-marks.js";
import { TrailApprovalDrawer, TrailSubstepBranch } from "./agent-trail.c-branch.js";
import { StepRowBar } from "./agent-trail.d-row.js";
import type {
  AgentTrailData,
  AgentTrailLabels,
  AgentTrailProps,
  AgentTrailSurface,
  TrailController,
  TrailStepItemProps,
} from "./agent-trail.types.js";
import {
  AGENT_TRAIL_CSS,
  atCardClass,
  atRootClass,
  atStateWrapClass,
} from "./agent-trail.variants.js";

function useTrailLiveClock(active: boolean, resetKey: string): number {
  const [tick, setTick] = useState({ key: resetKey, count: 0 });
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setTick((prev) =>
        prev.key === resetKey
          ? { key: resetKey, count: prev.count + 1 }
          : { key: resetKey, count: 1 },
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, resetKey]);
  return tick.key === resetKey ? tick.count : 0;
}

function useTrailExpansion(
  resolved: AgentTrailData | undefined,
  expanded: readonly string[] | undefined,
  defaultExpanded: readonly string[] | undefined,
  onExpandedChange: ((ids: string[]) => void) | undefined,
) {
  const [overrides, setOverrides] = useState<Record<string, boolean>>(() =>
    createInitialOverrides(defaultExpanded),
  );
  const onToggleExpand = useCallback(
    (stepId: string) => {
      if (!resolved) return;
      const current = buildExpandedList(resolved.steps, expanded, overrides);
      const isOpen = current.includes(stepId);
      const nextList = isOpen ? current.filter((id) => id !== stepId) : [...current, stepId];
      if (expanded === undefined) setOverrides((prev) => ({ ...prev, [stepId]: !isOpen }));
      onExpandedChange?.(nextList);
    },
    [resolved, expanded, overrides, onExpandedChange],
  );
  return { overrides, onToggleExpand };
}

function useTrailDrawerState() {
  const [showAllMap, setShowAllMap] = useState<Record<string, boolean>>(
    () => Object.create(null) as Record<string, boolean>,
  );
  const [openGateId, setOpenGateId] = useState<string | null>(null);
  const onToggleDrawer = useCallback(
    (stepId: string) => setOpenGateId((prev) => (prev === stepId ? null : stepId)),
    [],
  );
  const onCloseDrawer = useCallback(() => setOpenGateId(null), []);
  const onShowAllSubsteps = useCallback((stepId: string, showAll: boolean) => {
    setShowAllMap((prev) => ({ ...prev, [stepId]: showAll }));
  }, []);
  return { showAllMap, openGateId, onToggleDrawer, onCloseDrawer, onShowAllSubsteps };
}

function useTrailController<TSource>(props: AgentTrailProps<TSource>): TrailController {
  const { expanded, defaultExpanded, onExpandedChange, labels: labelOverrides } = props;
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AgentTrailData, TSource>(props);
  const status = resolveDataStatus(props.status, !resolved || resolved.steps.length === 0);
  const labels = useMemo<AgentTrailLabels>(
    () => ({ ...DEFAULT_AGENT_TRAIL_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const exp = useTrailExpansion(resolved, expanded, defaultExpanded, onExpandedChange);
  const drawer = useTrailDrawerState();
  const liveTick = useTrailLiveClock(hasRunningLiveStep(resolved), buildTrailClockKey(resolved));
  return {
    resolved,
    status,
    labels,
    controlledExpanded: expanded,
    liveTick,
    reducedMotion,
    ...exp,
    ...drawer,
    onApprove: props.onApprove,
    onDecline: props.onDecline,
  };
}

function TrailStepItem({ step, isFirst, isLast, prevDone, ctrl }: TrailStepItemProps) {
  const gateBtnRef = useRef<HTMLButtonElement | null>(null);
  const branchOpen = isStepExpanded(step, ctrl.controlledExpanded, ctrl.overrides);
  const drawerOpen = step.state === "waiting" && ctrl.openGateId === step.id;
  const showAll = Object.hasOwn(ctrl.showAllMap, step.id) && ctrl.showAllMap[step.id] === true;
  return (
    <li data-slot="at-step-item" data-state={step.state} className="relative list-none">
      <StepRowBar
        step={step}
        isFirst={isFirst}
        isLast={isLast}
        prevDone={prevDone}
        branchOpen={branchOpen}
        drawerOpen={drawerOpen}
        gateBtnRef={gateBtnRef}
        ctrl={ctrl}
      />
      {branchOpen ? (
        <TrailSubstepBranch
          step={step}
          isLast={isLast}
          showAll={showAll}
          reducedMotion={ctrl.reducedMotion}
          labels={ctrl.labels}
          onShowAllChange={(next) => ctrl.onShowAllSubsteps(step.id, next)}
        />
      ) : null}
      {drawerOpen ? (
        <TrailApprovalDrawer
          step={step}
          isLast={isLast}
          reducedMotion={ctrl.reducedMotion}
          labels={ctrl.labels}
          gateBtnRef={gateBtnRef}
          onClose={ctrl.onCloseDrawer}
          onApprove={ctrl.onApprove}
          onDecline={ctrl.onDecline}
        />
      ) : null}
    </li>
  );
}

function TrailCard({
  data,
  surface,
  ctrl,
}: {
  data: AgentTrailData;
  surface: AgentTrailSurface;
  ctrl: TrailController;
}) {
  const aria = data.title ?? ctrl.labels.trailAria;
  return (
    <section data-slot="at-card" aria-label={aria} className={atCardClass(surface)}>
      {data.title ? (
        <TrailHeader
          title={data.title}
          agent={data.agent}
          done={countCompletedSteps(data.steps)}
          total={data.steps.length}
        />
      ) : null}
      <ol aria-label={aria} className="m-0 p-0">
        {data.steps.map((step, idx) => (
          <TrailStepItem
            key={step.id}
            step={step}
            isFirst={idx === 0}
            isLast={idx === data.steps.length - 1}
            prevDone={idx > 0 && data.steps[idx - 1]?.state === "done"}
            ctrl={ctrl}
          />
        ))}
      </ol>
    </section>
  );
}

export function AgentTrail<TSource = AgentTrailData>(props: AgentTrailProps<TSource>) {
  const surface = props.surface ?? "clean";
  const ctrl = useTrailController(props);
  return (
    <div
      data-slot="agent-trail"
      data-surface={surface}
      data-status={ctrl.status}
      aria-busy={ctrl.status === "loading" || undefined}
      className={atRootClass(props.className)}
      {...omitAgentTrailProps(props as AgentTrailProps<unknown>)}
    >
      <style>{AGENT_TRAIL_CSS}</style>
      <DataState
        status={ctrl.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={ctrl.labels}
        skeletonRows={4}
        className={atStateWrapClass(surface)}
      >
        {ctrl.resolved ? <TrailCard data={ctrl.resolved} surface={surface} ctrl={ctrl} /> : null}
      </DataState>
    </div>
  );
}
