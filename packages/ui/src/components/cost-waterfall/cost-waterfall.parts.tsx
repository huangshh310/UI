/**
 * CostWaterfall 的顶栏、计量切换与汇总指标部件。
 */
import { cn } from "@matt-ui/utils";
import { ChartNoAxesGantt } from "lucide-react";
import type { ReactNode } from "react";
import { resolveRunStatusLabel } from "./cost-waterfall.model.js";
import type { CostTreeState } from "./cost-waterfall.state.js";
import {
  waterfallButton,
  waterfallFocus,
  waterfallLabel,
  waterfallRule,
} from "./cost-waterfall.variants.js";

function CostSwitch({ view: { mode, setMode, labels } }: { view: CostTreeState }) {
  return (
    <fieldset
      aria-label={labels.measureAria}
      className="m-0 flex shrink-0 rounded-md border-0 bg-foreground/5 p-0.5"
    >
      {(["cost", "tokens"] as const).map((key) => (
        <button
          key={key}
          type="button"
          className={cn(
            waterfallButton,
            waterfallFocus,
            "h-6 min-w-[61px] px-2 text-[12px] font-medium",
            mode === key
              ? "bg-card shadow-xs ring-1 ring-border hover:bg-card"
              : "text-muted-foreground",
          )}
          aria-pressed={mode === key}
          onClick={() => {
            if (key !== mode) setMode(key);
          }}
        >
          {key === "cost" ? labels.modeCost : labels.modeTokens}
        </button>
      ))}
    </fieldset>
  );
}

export function CostHead({
  title,
  task,
  settled,
  view,
}: {
  title: ReactNode;
  task?: ReactNode;
  settled: boolean;
  view: CostTreeState;
}) {
  const { runState, labels } = view;
  const taskTitle = typeof task === "string" ? task : undefined;
  return (
    <div
      data-slot="cost-waterfall-header"
      className={cn(
        waterfallRule,
        "flex min-h-[49px] flex-wrap items-center gap-2 px-3 py-2 pl-4 @max-[520px]:min-h-[77px]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 @max-[520px]:basis-full">
        <ChartNoAxesGantt aria-hidden="true" size={15} className="shrink-0 text-trail" />
        <span className="shrink-0 font-medium">{title}</span>
        {task && (
          <span className="truncate text-muted-foreground" title={taskTitle}>
            {task}
          </span>
        )}
      </div>
      <CostSwitch view={view} />
      {settled && (
        <output
          data-slot="cost-waterfall-run-status"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium @max-[520px]:ml-auto",
            runState === "running"
              ? "bg-trail/10 text-trail-strong"
              : runState === "failed"
                ? "bg-destructive/10 text-destructive"
                : "bg-success/10 text-success",
          )}
        >
          {runState === "running" && <span className="size-1.5 rounded-full bg-current" />}
          {resolveRunStatusLabel(runState, labels)}
        </output>
      )}
    </div>
  );
}

const MostExpensiveButton = ({ view }: { view: CostTreeState }) => {
  const {
    model: { top },
    formatValue,
    labels,
    locate,
  } = view;
  return (
    <button
      type="button"
      disabled={!top}
      onClick={locate}
      className={cn(
        waterfallButton,
        waterfallFocus,
        "col-span-full flex min-w-0 flex-col gap-1 px-3.5 text-left disabled:cursor-default disabled:hover:bg-transparent @min-[520px]:col-span-1 @min-[520px]:rounded-none @min-[520px]:border-l @min-[520px]:border-solid @min-[520px]:border-border",
      )}
    >
      <span className={waterfallLabel}>{labels.mostExpensive}</span>
      <span className="flex w-full min-w-0 items-baseline gap-2 font-medium">
        <span className="truncate">{top?.step.name ?? labels.emptyValue}</span>
        {top && (
          <span className="shrink-0 text-[12px] font-normal text-muted-foreground">
            {formatValue(top.step.cost!)}
          </span>
        )}
      </span>
    </button>
  );
};

export function CostTotals({ view }: { view: CostTreeState }) {
  const {
    model: { cost, input, output },
    formatValue,
    formatTokens,
    labels,
  } = view;
  return (
    <div
      data-slot="cost-waterfall-totals"
      className={cn(
        waterfallRule,
        "grid grid-cols-2 items-center gap-y-1.5 px-2 py-3 text-[15px] font-medium @min-[520px]:grid-cols-[1fr_1fr_1.4fr]",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1 px-3.5">
        <span className={waterfallLabel}>{labels.totalCost}</span>
        <span className="truncate">{formatValue(cost)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-0 border-l border-solid border-border px-4">
        <span className={waterfallLabel}>{labels.totalTokens}</span>
        <span className="flex items-baseline gap-2">
          {formatTokens(input + output)}
          <span className="truncate text-[12px] font-normal text-muted-foreground @max-[600px]:hidden">
            {labels.tokensBreakdown(formatTokens(input), formatTokens(output))}
          </span>
        </span>
      </div>
      <MostExpensiveButton view={view} />
    </div>
  );
}
