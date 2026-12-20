"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { PlanFooter, PlanHeader } from "./ai-agent-plan.chrome.js";
import { DEFAULT_AI_AGENT_PLAN_LABELS, formatPlanDuration } from "./ai-agent-plan.model.js";
import { PlanStepList } from "./ai-agent-plan.parts.js";
import type {
  AiAgentPlanBaseProps,
  AiAgentPlanData,
  AiAgentPlanProps,
  AiPlanStep,
} from "./ai-agent-plan.types.js";
import { PLAN_SHELL_CLASS } from "./ai-agent-plan.variants.js";

function nativeDivProps<TSource>(props: AiAgentPlanProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    subtitle: _subtitle,
    variant: _variant,
    selectedStepId: _selectedStepId,
    defaultSelectedStepId: _defaultSelectedStepId,
    onSelectedStepIdChange: _onSelectedStepIdChange,
    onStepSelect: _onStepSelect,
    onStepAdvance: _onStepAdvance,
    onReset: _onReset,
    onRefresh: _onRefresh,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePlanSelection(props: AiAgentPlanBaseProps) {
  const [innerSelected, setInnerSelected] = useState<string | undefined>(
    props.defaultSelectedStepId,
  );
  const selectedStepId = props.selectedStepId ?? innerSelected;
  const selectable = Boolean(
    props.onStepSelect ||
    props.onSelectedStepIdChange ||
    props.selectedStepId !== undefined ||
    props.defaultSelectedStepId !== undefined,
  );
  const handleSelect = (step: AiPlanStep) => {
    if (props.selectedStepId === undefined) setInnerSelected(step.id);
    props.onSelectedStepIdChange?.(step.id);
    props.onStepSelect?.(step);
  };
  return { selectedStepId, selectable, handleSelect };
}

function summarizePlan(steps: readonly AiPlanStep[]) {
  const done = steps.filter((s) => s.status === "completed").length;
  const pct = Math.round((done / Math.max(1, steps.length)) * 100);
  const finished = steps.length > 0 && done === steps.length;
  return { done, pct, finished };
}

interface PlanBodyProps {
  props: AiAgentPlanBaseProps;
  steps: readonly AiPlanStep[];
  dataStatus: ReturnType<typeof resolveDataStatus>;
  variant: NonNullable<AiAgentPlanBaseProps["variant"]>;
  reduced: boolean | null;
  selection: ReturnType<typeof usePlanSelection>;
  labels: typeof DEFAULT_AI_AGENT_PLAN_LABELS;
  summary: ReturnType<typeof summarizePlan>;
}

const PlanBody = ({
  props,
  steps,
  dataStatus,
  variant,
  reduced,
  selection,
  labels,
  summary,
}: PlanBodyProps) => (
  <DataState
    status={dataStatus}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={3}
  >
    <PlanStepList
      steps={steps}
      variant={variant}
      reduced={reduced}
      selectedStepId={selection.selectedStepId}
      selectable={selection.selectable}
      formatValue={props.formatValue ?? formatPlanDuration}
      onSelect={selection.handleSelect}
    />
    <PlanFooter
      variant={variant}
      finished={summary.finished}
      labels={labels}
      onReset={props.onReset}
      onAdvance={
        props.onStepAdvance ? () => props.onStepAdvance?.(summary.done, steps.length) : undefined
      }
    />
  </DataState>
);

export function AiAgentPlan<TSource = AiAgentPlanData>(props: AiAgentPlanProps<TSource>) {
  const variant = props.variant ?? "card";
  const reduced = useReducedMotion();
  const steps = useAdaptedData(props) ?? [];
  const dataStatus = resolveDataStatus(props.status, steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_AGENT_PLAN_LABELS, ...props.labels }),
    [props.labels],
  );
  const selection = usePlanSelection(props);
  const summary = summarizePlan(steps);
  const rootClass = cn(
    "flex w-full flex-col overflow-hidden text-card-foreground",
    PLAN_SHELL_CLASS[variant],
    props.className,
  );

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={dataStatus === "loading" || undefined}
      data-slot="ai-agent-plan"
      data-variant={variant}
      data-status={dataStatus}
      className={rootClass}
    >
      <PlanHeader
        title={props.title ?? labels.defaultTitle}
        subtitle={props.subtitle}
        variant={variant}
        showProgress={dataStatus === "success"}
        refreshing={dataStatus === "loading"}
        total={steps.length}
        reduced={reduced}
        labels={labels}
        onRefresh={props.onRefresh}
        {...summary}
      />
      <PlanBody
        props={props}
        steps={steps}
        dataStatus={dataStatus}
        variant={variant}
        reduced={reduced}
        selection={selection}
        labels={labels}
        summary={summary}
      />
    </div>
  );
}
