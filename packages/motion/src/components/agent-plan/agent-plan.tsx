"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Reorder } from "motion/react";
import { useId, useMemo, useRef } from "react";
import { DEFAULT_AGENT_PLAN_LABELS, summarizePlan } from "./agent-plan.model.js";
import { PlanAddRow, PlanFooter, PlanHeader } from "./agent-plan.parts.js";
import { PlanStepRow, type PlanRowActions } from "./agent-plan.row.js";
import { usePlanState, useStatusAnnouncements } from "./agent-plan.state.js";
import type {
  AgentPlanBaseProps,
  AgentPlanData,
  AgentPlanLabels,
  AgentPlanProps,
  AgentPlanStatus,
  PlanStep,
} from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

const EMPTY_STEPS: readonly PlanStep[] = [];

function nativeSectionProps<TSource>(props: AgentPlanProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    phase: _phase,
    defaultPhase: _defaultPhase,
    onStepsChange: _onStepsChange,
    onRun: _onRun,
    onCancel: _onCancel,
    onStepRetry: _onStepRetry,
    title: _title,
    estimate: _estimate,
    formatValue: _fv,
    formatDuration: _fd,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePlanRows(state: ReturnType<typeof usePlanState>, onStepRetry?: (id: string) => void) {
  const rowRefs = useRef<Map<string, HTMLElement>>(new Map());
  const registerRow = (id: string, el: HTMLElement | null) => {
    if (el) rowRefs.current.set(id, el);
    else rowRefs.current.delete(id);
  };
  const actions: PlanRowActions = {
    onRename: state.rename,
    onRemove: state.remove,
    onMove: (from, to) => {
      const movedId = state.steps[from]?.id;
      state.move(from, to);
      if (movedId) queueMicrotask(() => rowRefs.current.get(movedId)?.focus());
    },
    onFocusIndex: (idx) => {
      const target = state.steps[idx];
      if (target) rowRefs.current.get(target.id)?.focus();
    },
    onStepRetry,
  };
  return { registerRow, actions };
}

interface StepListProps {
  titleId: string;
  state: ReturnType<typeof usePlanState>;
  isDraft: boolean;
  hintId: string;
  labels: AgentPlanLabels;
  formatDuration?: (ms: number) => string;
  onStepRetry?: (id: string) => void;
}

function PlanStepList({
  titleId,
  state,
  isDraft,
  hintId,
  labels,
  formatDuration,
  onStepRetry,
}: StepListProps) {
  const { registerRow, actions } = usePlanRows(state, onStepRetry);
  return (
    <Reorder.Group
      data-slot="agent-plan-list"
      axis="y"
      values={[...state.steps]}
      onReorder={isDraft ? state.reorder : () => {}}
      aria-labelledby={titleId}
      className={planStyles.list}
    >
      {state.steps.map((step, index) => (
        <PlanStepRow
          key={step.id}
          step={step}
          index={index}
          total={state.steps.length}
          isDraft={isDraft}
          hintId={hintId}
          labels={labels}
          formatDuration={formatDuration}
          registerRow={registerRow}
          actions={actions}
        />
      ))}
    </Reorder.Group>
  );
}

interface PlanBodyProps {
  titleId: string;
  phase: AgentPlanStatus;
  state: ReturnType<typeof usePlanState>;
  labels: AgentPlanLabels;
  baseProps: AgentPlanBaseProps;
  onRunSteps?: (steps: PlanStep[]) => void;
}

function PlanBody({ titleId, phase, state, labels, baseProps, onRunSteps }: PlanBodyProps) {
  const hintId = useId();
  useStatusAnnouncements(state.steps, phase, labels, state.setAnnouncement);
  const summary = summarizePlan(state.steps, phase);

  return (
    <>
      <p id={hintId} className="sr-only">
        {labels.keyboardHint}
      </p>
      <PlanStepList
        titleId={titleId}
        state={state}
        isDraft={summary.isDraft}
        hintId={hintId}
        labels={labels}
        formatDuration={baseProps.formatDuration}
        onStepRetry={baseProps.onStepRetry}
      />
      <PlanAddRow isDraft={summary.isDraft} labels={labels} onAdd={state.add} />
      <PlanFooter
        phase={phase}
        steps={state.steps}
        activePos={summary.activePos}
        failedIndex={summary.failedIndex}
        labels={labels}
        formatDuration={baseProps.formatDuration}
        onRun={onRunSteps}
        onCancel={baseProps.onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {state.announcement}
      </output>
    </>
  );
}

function resolvePlanPhase(
  props: Pick<AgentPlanBaseProps, "phase" | "defaultPhase">,
  dataPhase?: AgentPlanStatus,
): AgentPlanStatus {
  return props.phase ?? dataPhase ?? props.defaultPhase ?? "draft";
}

function PlanDataRegion({
  status,
  data,
  titleId,
  phase,
  state,
  labels,
  props,
}: {
  status: ReturnType<typeof resolveDataStatus>;
  data: AgentPlanData | undefined;
  titleId: string;
  phase: AgentPlanStatus;
  state: ReturnType<typeof usePlanState>;
  labels: AgentPlanLabels;
  props: AgentPlanBaseProps;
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
      {data ? (
        <PlanBody
          titleId={titleId}
          phase={phase}
          state={state}
          labels={labels}
          baseProps={props}
          onRunSteps={props.onRun}
        />
      ) : null}
    </DataState>
  );
}

export function AgentPlan<TSource = AgentPlanData>(props: AgentPlanProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.steps.length);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_PLAN_LABELS, ...props.labels }), [props.labels]);
  const titleId = useId();
  const activePhase = resolvePlanPhase(props, data?.phase);
  const state = usePlanState({
    sourceSteps: data?.steps ?? EMPTY_STEPS,
    onStepsChange: props.onStepsChange,
    labels,
  });

  return (
    <article
      data-slot="agent-plan"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(planStyles.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <PlanHeader
        titleId={titleId}
        title={props.title ?? labels.defaultTitle}
        count={state.steps.length}
        estimate={props.estimate ?? data?.estimate}
        isDraft={activePhase === "draft"}
        showMeta={status === "success"}
        labels={labels}
        formatValue={props.formatValue}
      />
      <PlanDataRegion
        status={status}
        data={data}
        titleId={titleId}
        phase={activePhase}
        state={state}
        labels={labels}
        props={props}
      />
    </article>
  );
}
