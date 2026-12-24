import { cn } from "@matt-ui/utils";
import type {
  AgentOpsHealthTone,
  AgentOpsMarkTone,
  AgentOpsStyleVariant,
} from "./agent-ops-sidebar.types.js";

export const sidebarRootClass = (
  collapsed: boolean,
  variant: AgentOpsStyleVariant,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-3 pt-3.5 pb-3 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    variant === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const sidebarIconBtnClass = (size: "sm" | "md" | "lg", elevated = false): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6",
    size === "md" && "size-7",
    size === "lg" && "size-8",
    elevated
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-card"
      : "bg-transparent",
  );

export const navRowButtonClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const navKbdClass = (): string =>
  "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-card px-1.5 text-[11px] leading-4 font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]";

export const navBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const agentCardClass = (active: boolean, variant: AgentOpsStyleVariant): string =>
  cn(
    "relative grid grid-cols-[minmax(0,1fr)_auto] gap-y-2.5 rounded-[10px] bg-card px-3 pt-2.5 pb-3 transition-shadow duration-150",
    variant === "classic"
      ? "border border-border shadow-xs hover:shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.06)]",
    active && "ring-1 ring-border-strong",
  );

export const agentCollapsedTileClass = (active: boolean, enabled: boolean): string =>
  cn(
    "mx-auto flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "bg-accent ring-1 ring-border-strong"
      : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-accent",
    !enabled && "opacity-60",
  );

export const agentSwitchTrackClass = (checked: boolean): string =>
  cn(
    "relative z-10 inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    checked ? "bg-primary" : "bg-secondary ring-1 ring-inset ring-input",
  );

export const agentSwitchThumbClass = (checked: boolean): string =>
  cn(
    "pointer-events-none block size-3 rounded-full shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    checked ? "translate-x-3 bg-primary-foreground" : "translate-x-0 bg-card",
  );

export const toolChipClass = (index: number, disabled: boolean): string =>
  cn(
    "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-[filter,opacity] duration-200",
    index > 0 && "-ml-1.5",
    disabled && "opacity-50 grayscale",
  );

export const markCellColorClass = (tone: AgentOpsMarkTone): string => {
  if (tone === "teal") return "bg-palette-teal";
  if (tone === "purple") return "bg-palette-purple";
  if (tone === "amber") return "bg-palette-amber";
  if (tone === "green") return "bg-palette-green";
  return "bg-palette-blue";
};

export const healthDotClass = (tone: AgentOpsHealthTone): string => {
  if (tone === "warn") return "size-1.5 shrink-0 rounded-full bg-warning";
  if (tone === "bad") return "size-1.5 shrink-0 rounded-full bg-destructive";
  return "size-1.5 shrink-0 rounded-full bg-success";
};

export const barFillClass = (
  empty: boolean,
  hasRetry: boolean,
  dimmed: boolean,
  isCurrent: boolean,
): string => {
  const base =
    "block h-full w-full origin-bottom rounded-[2px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
  if (empty) return `${base} bg-foreground/[0.06]`;
  const color = hasRetry ? "bg-palette-pink" : "bg-palette-blue";
  const fade = dimmed ? "opacity-35" : isCurrent ? "opacity-75" : "";
  return cn(base, color, fade);
};
