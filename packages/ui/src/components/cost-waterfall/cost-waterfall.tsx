"use client";
import { ChartNoAxesGantt } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { CostWaterfallProps } from "./cost-waterfall.types.js";
import { useCostTree, navigate, type CostTreeState } from "./cost-waterfall.state.js";
import { runLabels, tokenCount, type WaterfallRow } from "./cost-waterfall.model.js";
import {
  waterfallShell,
  waterfallFocus,
  waterfallButton,
  waterfallRule,
  waterfallLabel,
  waterfallMotion,
  waterfallGrid,
} from "./cost-waterfall.variants.js";
import { CostAxis, ChartRow } from "./cost-waterfall.chart.js";
import { CostDetails } from "./cost-waterfall.details.js";

function CostSwitch({ view: { mode, setMode } }: { view: CostTreeState }) {
  return (
    <fieldset
      aria-label="Measure"
      className="m-0 flex shrink-0 border-0 rounded-md bg-foreground/5 p-0.5"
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
          {key === "cost" ? "Cost" : "Tokens"}
        </button>
      ))}
    </fieldset>
  );
}
function CostHead({ title, task, view }: { title: string; task?: string; view: CostTreeState }) {
  const { state } = view;
  return (
    <div
      className={cn(
        waterfallRule,
        "flex min-h-[49px] flex-wrap items-center gap-2 px-3 py-2 pl-4 @max-[520px]:min-h-[77px]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 @max-[520px]:basis-full">
        <ChartNoAxesGantt aria-hidden size={15} className="shrink-0 text-trail" />
        <span className="shrink-0 font-medium">{title}</span>
        {task && (
          <span className="truncate text-muted-foreground" title={task}>
            {task}
          </span>
        )}
      </div>

      <CostSwitch view={view} />
      <output
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium @max-[520px]:ml-auto",
          state === "running"
            ? "bg-trail/10 text-trail-strong"
            : state === "failed"
              ? "bg-destructive/10 text-destructive"
              : "bg-success/10 text-success",
        )}
      >
        {state === "running" && <span className="size-1.5 rounded-full bg-current " />}
        {runLabels[state]}
      </output>
    </div>
  );
}
function CostTotals({ view }: { view: CostTreeState }) {
  const {
    model: { top, cost, input, output },
    formatCost,
    locate,
  } = view;
  return (
    <div
      className={cn(
        waterfallRule,
        "grid grid-cols-2 items-center gap-y-1.5 px-2 py-3 text-[15px] font-medium @min-[520px]:grid-cols-[1fr_1fr_1.4fr]",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1 px-3.5">
        <span className={waterfallLabel}>Total cost</span>
        <span className="truncate">{formatCost(cost)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-0 border-l border-solid border-border px-4">
        <span className={waterfallLabel}>Total tokens</span>
        <span className="flex items-baseline gap-2">
          {tokenCount(input + output)}
          <span className="truncate text-[12px] font-normal text-muted-foreground @max-[600px]:hidden">
            {tokenCount(input)} in · {tokenCount(output)} out
          </span>
        </span>
      </div>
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
        <span className={waterfallLabel}>Most expensive</span>
        <span className="flex w-full min-w-0 items-baseline gap-2 font-medium">
          <span className="truncate">{top?.step.name ?? "–"}</span>
          {top && (
            <span className="shrink-0 text-[12px] font-normal text-muted-foreground">
              {formatCost(top.step.cost!)}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
interface TreeItemProps {
  row: WaterfallRow;
  index: number;
  view: CostTreeState;
}
function CostTreeItem({ row, index, view }: TreeItemProps) {
  const { mode, model, openId, formatCost, activeId, setActive, show, fold } = view;
  const { step, depth, descendants, folded } = row;
  const open = step.id === openId;
  return (
    <div
      data-step={step.id}
      role="treeitem"
      aria-level={depth}
      aria-expanded={descendants ? !folded : undefined}
      tabIndex={activeId === step.id ? 0 : -1}
      onFocus={() => setActive(step.id)}
      onKeyDown={(event) => navigate(event, row, index, view)}
      onClick={(event) => {
        if ((event.target as Element).closest('[data-slot="cost-waterfall-details"]')) return;
        event.currentTarget.focus({ preventScroll: true });
        show(open ? null : step);
      }}
      className={cn(
        waterfallFocus,
        "cursor-pointer transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] animate-[matt-cost-row_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none",
        open && "bg-foreground/[0.035]",
      )}
    >
      <ChartRow
        row={row}
        mode={mode}
        model={model}
        formatCost={formatCost}
        fold={() => fold(row)}
      />
      <span className="sr-only">
        {step.kind}, {runLabels[step.status]}, {formatCost(row.cost)},{" "}
        {tokenCount(row.input + row.output)} tokens
      </span>
      {open && (
        <div data-slot="cost-waterfall-details" className="cursor-auto">
          <CostDetails step={step} />
        </div>
      )}
    </div>
  );
}
function CostTree({
  title,
  maxHeight,
  view,
}: {
  title: string;
  maxHeight?: number;
  view: CostTreeState;
}) {
  const { model, mode, formatCost, tree } = view;
  const { rows } = model;
  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className={cn(
          waterfallGrid,
          "pointer-events-none absolute inset-0 -z-10 @max-[520px]:block",
        )}
      >
        <div className="relative col-start-2 h-full">
          {model.ticks.map((t) => (
            <span
              key={t}
              className="absolute inset-y-0 w-px bg-border"
              style={{ left: `${((t - model.min) / model.span) * 100}%` }}
            />
          ))}
        </div>
      </div>
      <CostAxis mode={mode} model={model} formatCost={formatCost} />
      {rows.length === 0 ? (
        <div className="p-4 text-center text-muted-foreground">No steps yet</div>
      ) : (
        <div
          ref={tree}
          role="tree"
          aria-label={title}
          style={{ maxHeight }}
          className="overflow-auto"
        >
          {rows.map((row, index) => (
            <CostTreeItem key={row.step.id} row={row} index={index} view={view} />
          ))}
        </div>
      )}
    </div>
  );
}
export function CostWaterfall(options: CostWaterfallProps) {
  const {
    steps,
    title = "Run cost",
    task,
    status,
    mode,
    defaultMode,
    onModeChange,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    openId,
    defaultOpenId,
    onOpenChange,
    maxHeight,
    formatCost,
    className,
    ...props
  } = options;
  const view = useCostTree({
    steps,
    status,
    mode,
    defaultMode,
    onModeChange,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    openId,
    defaultOpenId,
    onOpenChange,
    formatCost,
  });
  return (
    <div data-slot="cost-waterfall" className={cn(waterfallShell, className)} {...props}>
      <style>{waterfallMotion}</style>
      <CostHead view={view} title={title} task={task} />
      <CostTotals view={view} />
      <CostTree view={view} title={title} maxHeight={maxHeight} />
    </div>
  );
}
