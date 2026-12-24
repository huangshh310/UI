import { cn } from "@matt-ui/utils";
import type { AgentOverviewSurface } from "./agent-overview.types.js";

export const overviewRootClass = (className?: string): string =>
  cn(
    "@container/aov flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased",
    className,
  );

export const overviewGridClass = (): string =>
  "grid w-full min-w-0 grid-cols-1 items-stretch gap-3 @min-[720px]/aov:grid-cols-2";

const framedMotionCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 flex h-full w-full max-w-none flex-col",
    "[&>div]:flex [&>div]:h-full [&>div]:flex-1 [&>div]:flex-col",
    surface === "classic"
      ? "[&>div]:rounded-2xl [&>div]:bg-muted [&>div]:p-1 [&>div]:pt-0 [&>div]:shadow-xs [&>div]:ring-1 [&>div]:ring-border/70"
      : "[&>div]:rounded-xl [&>div]:bg-foreground/[0.02] [&>div]:p-0.5 [&>div]:pt-0 [&>div]:shadow-none [&>div]:ring-1 [&>div]:ring-inset [&>div]:ring-border/75 dark:[&>div]:bg-foreground/[0.03]",
  );

export const toolCallsCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=tool-activity-header]]:min-h-12 [&_[data-slot=tool-activity-header]]:px-3 [&_[data-slot=tool-activity-header]]:py-0",
    "[&_[data-slot=tool-activity-header]>div>span:first-child]:size-7 [&_[data-slot=tool-activity-header]>div>span:first-child]:bg-card [&_[data-slot=tool-activity-header]>div>span:first-child]:text-palette-orange [&_[data-slot=tool-activity-header]>div>span:first-child]:shadow-2xs [&_[data-slot=tool-activity-header]>div>span:first-child]:ring-1 [&_[data-slot=tool-activity-header]>div>span:first-child]:ring-border/80",
    "[&_[data-slot=data-state]]:flex [&_[data-slot=data-state]]:min-h-[152px] [&_[data-slot=data-state]]:flex-1 [&_[data-slot=tool-activity-body]]:flex-1",
    surface === "classic"
      ? "[&_[data-slot=data-state]]:rounded-xl [&_[data-slot=tool-activity-body]]:rounded-xl"
      : "[&_[data-slot=data-state]]:rounded-[10px] [&_[data-slot=tool-activity-body]]:rounded-[10px]",
  );

export const timeSplitCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 flex h-full w-full max-w-none flex-col",
    "[&_[data-slot=time-split-header]]:min-h-12 [&_[data-slot=time-split-header]]:px-3 [&_[data-slot=time-split-header]]:py-0",
    "[&_[data-slot=time-split-panel]]:min-h-[152px] [&_[data-slot=time-split-panel]]:flex-1 [&_[data-slot=time-split-panel]]:justify-between [&_[data-slot=time-split-panel]]:py-3.5 [&_[data-slot=time-split-panel]]:shadow-2xs",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 pt-0 shadow-xs ring-1 ring-border/70 [&_[data-slot=time-split-action]]:rounded-full [&_[data-slot=time-split-panel]]:rounded-xl"
      : "rounded-xl bg-foreground/[0.02] p-0.5 pt-0 ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03] [&_[data-slot=time-split-panel]]:rounded-[10px]",
  );

export const tokenBudgetCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=token-budget-header]]:min-h-12 [&_[data-slot=token-budget-header]]:px-3 [&_[data-slot=token-budget-header]]:py-0",
    "[&_[data-slot=token-budget-body]]:min-h-[152px] [&_[data-slot=token-budget-body]]:flex-1 [&_[data-slot=token-budget-body]]:justify-between",
    surface === "classic"
      ? "[&_[data-slot=token-budget-body]]:rounded-xl"
      : "[&_[data-slot=token-budget-body]]:rounded-[10px]",
  );

export const latencyRangeCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    "mx-0 h-full w-full max-w-none grid-rows-[auto_1fr]",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 pt-0 shadow-xs ring-1 ring-border/70 [&_button]:rounded-full"
      : "rounded-xl bg-foreground/[0.02] p-0.5 pt-0 shadow-none ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03]",
  );

export const runTransitCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=run-transit-header]]:min-h-12 [&_[data-slot=run-transit-header]]:px-3 [&_[data-slot=run-transit-header]]:py-0",
    "[&_[data-slot=run-transit-panel]]:min-h-[152px] [&_[data-slot=run-transit-panel]]:flex-1 [&_[data-slot=run-transit-panel]]:justify-center",
    surface === "classic"
      ? "[&_[data-slot=run-transit-panel]]:rounded-xl"
      : "[&_[data-slot=run-transit-panel]]:rounded-[10px]",
  );

export const runWindowCardClass = (surface: AgentOverviewSurface): string =>
  cn(
    framedMotionCardClass(surface),
    "[&_[data-slot=run-window-header]]:min-h-12 [&_[data-slot=run-window-header]]:px-3 [&_[data-slot=run-window-header]]:py-0",
    "[&_[data-slot=run-window-body]]:min-h-[152px] [&_[data-slot=run-window-body]]:flex-1 [&_[data-slot=run-window-body]]:justify-center",
    surface === "classic"
      ? "[&_[data-slot=run-window-body]]:rounded-xl"
      : "[&_[data-slot=run-window-body]]:rounded-[10px]",
  );
