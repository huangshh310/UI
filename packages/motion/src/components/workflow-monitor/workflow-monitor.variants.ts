import { cn } from "@matt-ui/utils";
import type {
  MonitorControlMode,
  MonitorPhaseKind,
  WorkflowMonitorSurface,
} from "./workflow-monitor.types.js";

export const wmRootClass = (surface: WorkflowMonitorSurface, className?: string): string =>
  cn(
    "@container/wm relative box-border flex w-full max-w-[720px] min-w-0 flex-col overflow-hidden rounded-[14px] bg-card text-[13px] leading-5 text-foreground antialiased",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    className,
  );

export const wmStatusBadgeClass = (mode: MonitorControlMode): string => {
  const base =
    "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-[6px] px-2 text-[11.5px] leading-none font-medium";
  if (mode === "done") return `${base} bg-success-soft text-success`;
  if (mode === "you") return `${base} bg-secondary text-foreground ring-1 ring-border`;
  return `${base} bg-info-soft text-info`;
};

export const wmTakeoverBtnClass = (isYou: boolean): string =>
  cn(
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium shadow-sm transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    isYou
      ? "bg-primary text-primary-foreground hover:opacity-90"
      : "bg-card text-foreground ring-1 ring-border hover:bg-accent",
  );

export const wmPhaseDotColorClass = (kind: MonitorPhaseKind): string => {
  if (kind === "open") return "bg-palette-amber";
  if (kind === "click") return "bg-palette-red";
  if (kind === "type") return "bg-palette-purple";
  if (kind === "lookup") return "bg-palette-blue";
  if (kind === "wait") return "bg-palette-purple/75";
  if (kind === "you") return "bg-palette-orange";
  return "bg-palette-blue";
};
