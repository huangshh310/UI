import { cn } from "@matt-ui/utils";
import type { AutomationRunStatus, AutomationSidebarSurface } from "./automation-sidebar.types.js";

export const automationRootClass = (
  collapsed: boolean,
  surface: AutomationSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-2 pt-3 pb-2 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const automationIconBtnClass = (size: "sm" | "md" | "lg", elevated = false): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[7px] border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6 rounded-md",
    size === "md" && "size-7",
    size === "lg" && "size-8",
    elevated
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)] hover:bg-card"
      : "bg-transparent",
  );

export const automationCreateBtnClass = (collapsed: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-opacity duration-150",
    "hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 p-0" : "h-8 min-w-0 flex-1 gap-1.5 px-2.5 text-[13px]",
  );

export const automationNavRowClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const automationFlowRowClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2 px-1.5 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const automationBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const automationAppTileClass = (index: number, collapsed: boolean): string =>
  cn(
    "inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-card shadow-[0_0_0_1.5px_var(--ui-sidebar),0_0_0_2px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
    index === 0 ? "relative z-10" : "relative z-0 -ml-2",
    index > 0 && collapsed && "hidden",
  );

export const automationRunPillClass = (
  status: AutomationRunStatus,
  reducedMotion: boolean,
): string => {
  if (status === "failed") return "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-pink";
  if (status === "skipped") return "block h-1.5 w-[3px] shrink-0 rounded-[1.5px] bg-foreground/20";
  if (status === "running") {
    return cn(
      "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-blue",
      !reducedMotion && "animate-pulse",
    );
  }
  return "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-blue";
};

export const automationUsageCardClass = (surface: AutomationSidebarSurface): string =>
  cn(
    "flex flex-col gap-2 rounded-[10px] bg-card px-3 pt-2.5 pb-3",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
