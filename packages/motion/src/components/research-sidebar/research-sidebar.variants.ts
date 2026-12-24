import { cn } from "@matt-ui/utils";
import type { ResearchSidebarSurface } from "./research-sidebar.types.js";

export const rsbRootClass = (
  collapsed: boolean,
  surface: ResearchSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-3 pt-3.5 pb-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const rsbElevatedBtnClass = (size: "md" | "lg"): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-card text-muted-foreground transition-colors duration-150",
    "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "md" ? "size-7" : "size-9",
  );

export const rsbPrimaryBtnClass = (collapsed: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary font-medium text-primary-foreground shadow-xs transition-opacity duration-150",
    "hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 p-0" : "h-9 min-w-0 flex-1 gap-2 px-2.5 text-[13px]",
  );

export const rsbRowBtnClass = (
  active: boolean,
  collapsed: boolean,
  compact = false,
  useMotionBg = false,
): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : compact
        ? "h-[30px] w-full gap-2 px-2 text-left"
        : "h-8 w-full gap-2.5 px-2 text-left",
    active
      ? useMotionBg
        ? "bg-transparent font-medium text-foreground"
        : "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const rsbFootCardClass = (surface: ResearchSidebarSurface, collapsed: boolean): string => {
  if (collapsed) return "flex flex-col items-center";
  return cn(
    "flex flex-col rounded-[10px] bg-card p-1",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
};

export const rsbSwitchTrackClass = (checked: boolean): string =>
  cn(
    "relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    checked ? "bg-primary" : "bg-foreground/15",
  );

export const rsbSwitchThumbClass = (checked: boolean): string =>
  cn(
    "pointer-events-none block size-3 rounded-full bg-card shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    checked ? "translate-x-3" : "translate-x-0",
  );
