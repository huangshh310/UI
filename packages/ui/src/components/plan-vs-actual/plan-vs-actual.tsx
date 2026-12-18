"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { PlanTimeline } from "./plan-vs-actual.chart.js";
import {
  buildSchedule,
  planClock,
  planDifference,
  planDollars,
  type PlanDisplay,
} from "./plan-vs-actual.model.js";
import type { PlanVsActualProps } from "./plan-vs-actual.types.js";
import { differenceTone, planVsActualVariants } from "./plan-vs-actual.variants.js";

function PlanCost({ schedule: { cost, planCost }, formatCost }: PlanDisplay) {
  if (cost === undefined) {
    return planCost === undefined ? null : <span>预算 {formatCost(planCost)}</span>;
  }
  const actual = formatCost(cost);
  const budget = planCost === undefined ? undefined : formatCost(planCost);
  const over = planCost !== undefined && cost > planCost && actual !== budget;
  return (
    <span>
      费用 <span className={over ? "text-warning" : "text-card-foreground"}>{actual}</span>
      {budget !== undefined && ` / ${budget}`}
    </span>
  );
}

function PlanSummary(display: PlanDisplay) {
  const { schedule, formatTime } = display;
  const { delta } = schedule;
  const difference = planDifference(delta, formatTime);
  return (
    <>
      <div className="col-span-2 row-start-2 flex flex-wrap gap-x-4 text-xs wrap-anywhere text-muted-foreground @[35rem]:col-span-1 @[35rem]:col-start-2 @[35rem]:row-start-1">
        <span>
          时间 <span className="text-card-foreground">{formatTime(schedule.time)}</span>
          {` / ${formatTime(schedule.plan)}`}
        </span>
        <PlanCost {...display} />
      </div>
      <span
        className={cn(
          "col-start-2 row-start-1 justify-self-end rounded-md px-2 py-0.5 text-xs font-medium wrap-anywhere group-data-[surface=classic]/plan:rounded-full @[35rem]:col-start-3",
          differenceTone(delta),
        )}
      >
        {delta === 0 ? "按计划" : delta > 0 ? `+${difference} 落后` : `−${difference} 提前`}
      </span>
    </>
  );
}

function PlanHeading({
  title,
  task,
  headingId,
}: Pick<PlanVsActualProps, "title" | "task"> & { headingId: string }) {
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

export function PlanVsActual({
  steps,
  now,
  task,
  title = "计划与实际",
  surface = "clean",
  formatTime = planClock,
  formatCost = planDollars,
  className,
  ...props
}: PlanVsActualProps) {
  const headingId = useId();
  const schedule = useMemo(() => buildSchedule(steps, now), [steps, now]);
  const display = { schedule, formatTime, formatCost };
  return (
    <section
      aria-labelledby={props["aria-label"] ? undefined : headingId}
      {...props}
      data-slot="plan-vs-actual"
      data-surface={surface}
      className={cn(planVsActualVariants({ surface }), className)}
    >
      <header className="grid min-h-[2.875rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-x-0 border-t-0 border-b border-solid border-border px-3 py-2.5 @[35rem]:grid-cols-[minmax(0,1fr)_auto_auto] @[35rem]:px-4">
        <PlanHeading headingId={headingId} title={title} task={task} />
        {steps.length > 0 && <PlanSummary {...display} />}
      </header>
      {steps.length > 0 ? (
        <PlanTimeline {...display} />
      ) : (
        <p className="m-0 p-4 text-center text-muted-foreground">暂无步骤</p>
      )}
    </section>
  );
}
