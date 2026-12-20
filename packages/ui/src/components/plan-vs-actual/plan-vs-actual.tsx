"use client";

/**
 * PlanVsActual：在同一条时间轴上对照步骤的计划工期与实际耗时。
 * 步骤数据由使用者提供（data，可经 adapter 从自有结构转换），组件负责排期推导、
 * 时间轴渲染与加载 / 空 / 错误状态；标题栏在各状态下保持可见。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { PlanTimeline } from "./plan-vs-actual.chart.js";
import {
  buildSchedule,
  DEFAULT_PLAN_VS_ACTUAL_LABELS,
  planClock,
  planDifference,
  planDollars,
  type PlanDisplay,
} from "./plan-vs-actual.model.js";
import type {
  PlanVsActualBaseProps,
  PlanVsActualData,
  PlanVsActualProps,
} from "./plan-vs-actual.types.js";
import { differenceTone, planVsActualVariants } from "./plan-vs-actual.variants.js";

const NO_STEPS: PlanVsActualData = [];

function PlanCost({ schedule: { cost, planCost }, formatCost, labels }: PlanDisplay) {
  if (cost === undefined) {
    return planCost === undefined ? null : <span>{labels.budget(formatCost(planCost))}</span>;
  }
  const actual = formatCost(cost);
  const budget = planCost === undefined ? undefined : formatCost(planCost);
  const over = planCost !== undefined && cost > planCost && actual !== budget;
  return (
    <span>
      {labels.cost} <span className={over ? "text-warning" : "text-card-foreground"}>{actual}</span>
      {budget !== undefined && ` / ${budget}`}
    </span>
  );
}

function differenceText({ schedule: { delta }, formatTime, labels }: PlanDisplay) {
  if (delta === 0) return labels.onSchedule;
  const difference = planDifference(delta, formatTime);
  return delta > 0 ? labels.behind(difference) : labels.ahead(difference);
}

function PlanSummary(display: PlanDisplay) {
  const { schedule, formatTime, labels } = display;
  return (
    <>
      <div
        data-slot="plan-vs-actual-summary"
        className="col-span-2 row-start-2 flex flex-wrap gap-x-4 text-xs wrap-anywhere text-muted-foreground @[35rem]:col-span-1 @[35rem]:col-start-2 @[35rem]:row-start-1"
      >
        <span>
          {labels.time} <span className="text-card-foreground">{formatTime(schedule.time)}</span>
          {` / ${formatTime(schedule.plan)}`}
        </span>
        <PlanCost {...display} />
      </div>
      <span
        data-slot="plan-vs-actual-difference"
        className={cn(
          "col-start-2 row-start-1 justify-self-end rounded-md px-2 py-0.5 text-xs font-medium wrap-anywhere group-data-[surface=classic]/plan:rounded-full @[35rem]:col-start-3",
          differenceTone(schedule.delta),
        )}
      >
        {differenceText(display)}
      </span>
    </>
  );
}

function PlanHeading({
  title,
  task,
  headingId,
}: Pick<PlanVsActualBaseProps, "title" | "task"> & { headingId: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-trail-strong">
        <rect x="1" y="2" width="7" height="3" rx="1.5" />
        <rect x="4" y="6" width="9" height="3" rx="1.5" opacity="0.6" />
        <rect x="8" y="10" width="7" height="3" rx="1.5" opacity="0.3" />
      </svg>
      <h2
        id={headingId}
        className="m-0 max-w-full shrink-0 truncate text-[13px] leading-5 font-medium"
      >
        {title}
      </h2>
      {task && (
        <span className="hidden min-w-0 shrink-[3] truncate text-muted-foreground @[35rem]:block">
          {task}
        </span>
      )}
    </div>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: PlanVsActualProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    title: _title,
    task: _task,
    surface: _surface,
    formatTime: _formatTime,
    formatCost: _formatCost,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePlanDisplay(
  steps: PlanVsActualData,
  { now, formatTime, formatCost, labels }: PlanVsActualBaseProps,
): PlanDisplay {
  const schedule = useMemo(() => buildSchedule(steps, now), [steps, now]);
  const merged = useMemo(() => ({ ...DEFAULT_PLAN_VS_ACTUAL_LABELS, ...labels }), [labels]);
  return {
    schedule,
    formatTime: formatTime ?? planClock,
    formatCost: formatCost ?? planDollars,
    labels: merged,
  };
}

interface PlanRegionProps {
  props: PlanVsActualBaseProps;
  status: DataStatus;
  display: PlanDisplay;
}

const PlanDataRegion = ({ props, status, display }: PlanRegionProps) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={display.labels}
    skeletonRows={4}
  >
    <PlanTimeline {...display} />
  </DataState>
);

export function PlanVsActual<TSource = PlanVsActualData>(props: PlanVsActualProps<TSource>) {
  const headingId = useId();
  const steps = useAdaptedData(props) ?? NO_STEPS;
  const status = resolveDataStatus(props.status, steps.length === 0);
  const display = usePlanDisplay(steps, props);
  const surface = props.surface ?? "clean";
  return (
    <section
      aria-labelledby={props["aria-label"] ? undefined : headingId}
      aria-busy={status === "loading" || undefined}
      {...nativeSectionProps(props)}
      data-slot="plan-vs-actual"
      data-surface={surface}
      data-status={status}
      className={cn(planVsActualVariants({ surface }), props.className)}
    >
      <header
        data-slot="plan-vs-actual-header"
        className="grid min-h-[2.875rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-x-0 border-t-0 border-b border-solid border-border px-3 py-2.5 @[35rem]:grid-cols-[minmax(0,1fr)_auto_auto] @[35rem]:px-4"
      >
        <PlanHeading
          headingId={headingId}
          title={props.title ?? display.labels.title}
          task={props.task}
        />
        {status === "success" && <PlanSummary {...display} />}
      </header>
      <PlanDataRegion props={props} status={status} display={display} />
    </section>
  );
}
