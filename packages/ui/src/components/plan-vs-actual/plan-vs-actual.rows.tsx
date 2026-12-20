import { cn } from "@matt-ui/utils";
import { Check, CircleDashed, LoaderCircle } from "lucide-react";
import { memo, useId } from "react";
import { planDifference, type PlanDisplay, type PlanRow } from "./plan-vs-actual.model.js";
import { differenceTone, planBarStyle, planRowStyle } from "./plan-vs-actual.variants.js";

interface StepDisplay extends PlanDisplay {
  row: PlanRow;
  active: boolean;
}

function stepDescription({ row, formatTime, formatCost, labels }: StepDisplay) {
  const { step, state, elapsed, delta } = row;
  const details = [step.title, labels.stepPlan(formatTime(step.plan))];
  if (state === "waiting") details.push(labels.stepWaiting(formatTime(row.start)));
  else details.push((state === "done" ? labels.stepDone : labels.stepRunning)(formatTime(elapsed)));
  if (delta !== 0) {
    details.push(
      (delta > 0 ? labels.stepOver : labels.stepAhead)(planDifference(delta, formatTime)),
    );
  }
  if (step.cost !== undefined) details.push(labels.stepCost(formatCost(step.cost)));
  if (step.planCost !== undefined) details.push(labels.budget(formatCost(step.planCost)));
  return details.join(labels.separator);
}

function stepDependencies({ before, after }: PlanRow, labels: StepDisplay["labels"]) {
  const details = [];
  if (before.length) details.push(labels.dependsOn(before.map((item) => item.step.title)));
  if (after.length) details.push(labels.followedBy(after.map((item) => item.step.title)));
  return details.join(labels.separator);
}

function StepName({ row: { step, state } }: { row: PlanRow }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex min-w-0 items-center gap-1 pr-1 pl-(--plan-edge) @max-[24rem]:-translate-y-2.5 @max-[24rem]:text-xs @[24rem]:gap-2 @[24rem]:pr-2",
        state === "waiting" && "text-muted-foreground",
      )}
    >
      {state === "running" ? (
        <LoaderCircle className="size-3.5 shrink-0 animate-spin text-trail-strong motion-reduce:animate-none" />
      ) : state === "done" ? (
        <Check className="size-3.5 shrink-0 text-muted-foreground" />
      ) : (
        <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" />
      )}
      {step.icon != null && (
        <span className="hidden size-3.5 shrink-0 items-center justify-center @[35rem]:inline-flex [&_svg]:size-full">
          {step.icon}
        </span>
      )}
      <span className="truncate" title={step.title}>
        {step.title}
      </span>
    </span>
  );
}

function StepBars({ row, schedule: { percent }, active }: StepDisplay) {
  const { step, planStart, start, finish, elapsed, delta, state } = row;
  const remaining = finish - start - elapsed;
  const highlight = active && "ring-context-file/65";
  return (
    <span className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 [&>span]:absolute [&>span]:h-full">
      {remaining > 0 && (
        <span
          className={cn(planBarStyle.forecast, active && "ring-input")}
          style={{ left: percent(start + elapsed), width: percent(remaining) }}
        />
      )}
      {elapsed > 0 && (
        <span
          className={cn(
            planBarStyle.actual,
            delta > 0 && "rounded-r-none",
            state === "running" && "bg-linear-to-r from-context-file/10 to-context-file/30",
            highlight,
          )}
          style={{ left: percent(start), width: percent(Math.min(elapsed, step.plan)) }}
        />
      )}
      {delta > 0 && (
        <span
          className={cn(planBarStyle.over, active && "ring-conflict/60")}
          style={{ left: percent(start + step.plan), width: percent(delta) }}
        />
      )}
      <span
        className={planBarStyle.plan}
        style={{ left: percent(planStart), width: percent(step.plan) }}
      />
    </span>
  );
}

function StepValues({ row, formatCost, formatTime, active, schedule, labels }: StepDisplay) {
  const { step, finish, elapsed, delta, state } = row;
  const cost = step.cost ?? step.planCost;
  const showCost = active && cost !== undefined;
  return (
    <span className="absolute top-0 right-full flex w-(--plan-name) translate-y-0.5 items-center pl-(--plan-edge) text-xs whitespace-nowrap @[24rem]:relative @[24rem]:right-auto @[24rem]:w-auto @[24rem]:translate-y-0 @[24rem]:pl-0">
      <span className="hidden @[24rem]:block" style={{ width: schedule.percent(finish) }} />
      <span className="flex max-w-full shrink-0 items-center gap-1 rounded-sm bg-card/95 @[24rem]:ml-1 @[24rem]:px-0.5 [&>span]:truncate">
        <span className={state === "waiting" ? "text-muted-foreground" : undefined}>
          {formatTime(state === "waiting" ? step.plan : elapsed)}
        </span>
        {delta !== 0 && (
          <span
            className={cn(
              "rounded-sm px-1 font-medium",
              differenceTone(delta),
              showCost && "@max-[24rem]:hidden",
            )}
          >
            {delta > 0 ? "+" : "−"}
            {planDifference(delta, formatTime)}
          </span>
        )}
        {showCost && (
          <span className="ml-1 text-muted-foreground">
            {step.cost === undefined ? labels.budget(formatCost(cost)) : formatCost(cost)}
          </span>
        )}
      </span>
    </span>
  );
}

interface PlanItemProps extends StepDisplay {
  onHover: (id: string | null) => void;
  onFocus: (id: string | null) => void;
}

export const PlanItem = memo(function PlanItem({ onHover, onFocus, ...display }: PlanItemProps) {
  const { row, active } = display;
  const descriptionId = useId();
  const dependencies = stepDependencies(row, display.labels);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 聚焦与悬停均展示依赖关系，保留列表项语义
    <li
      className={planRowStyle}
      data-active={active}
      aria-label={stepDescription(display)}
      aria-describedby={dependencies ? descriptionId : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Tab 逐步查看依赖与费用
      tabIndex={0}
      onMouseEnter={() => onHover(row.step.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onFocus(row.step.id)}
      onBlur={() => onFocus(null)}
    >
      <StepName row={row} />
      <span aria-hidden="true" className="relative min-w-0">
        <StepBars {...display} />
        <StepValues {...display} />
      </span>
      {dependencies && (
        <span hidden id={descriptionId}>
          {dependencies}
        </span>
      )}
    </li>
  );
});
