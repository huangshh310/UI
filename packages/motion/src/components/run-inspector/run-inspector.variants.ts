import { cn } from "@matt-ui/utils";
import type { RunInspectorSurface, RunSpanKind, RunSpanStatus } from "./run-inspector.types.js";

export const riRootClass = (className?: string): string =>
  cn(
    "@container/ri relative box-border flex w-full max-w-[960px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    className,
  );

export const riSummaryCardClass = (surface: RunInspectorSurface): string =>
  cn(
    "mx-auto mb-5 w-full max-w-[680px] rounded-[10px] bg-card px-5 py-3",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]",
  );

export const riAgentCardClass = (
  surface: RunInspectorSurface,
  selected: boolean,
  dimmed: boolean,
): string =>
  cn(
    "relative flex min-w-0 flex-col gap-1.5 rounded-lg bg-card p-2.5 text-card-foreground transition-[opacity,box-shadow] duration-200 motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    selected && "ring-1 ring-signal/60 shadow-sm",
    dimmed && "opacity-40",
  );

export const riStatusPillClass = (status: RunSpanStatus): string => {
  const base =
    "inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[4px] px-1.5 text-[11px] leading-none font-medium";
  if (status === "done") return `${base} bg-success-soft text-success`;
  if (status === "failed") return `${base} bg-destructive-soft text-destructive`;
  if (status === "waiting") return `${base} bg-warning-soft text-warning`;
  return `${base} bg-info-soft text-info`;
};

export const riCallBarClass = (
  kind: RunSpanKind,
  status: RunSpanStatus,
  _reducedMotion: boolean,
): string => {
  const base =
    "absolute inset-y-0 overflow-hidden rounded-[2.5px] border-r-2 transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  if (status === "failed") return `${base} bg-destructive-soft border-destructive`;
  if (status === "running") {
    return cn(
      base,
      kind === "llm"
        ? "bg-palette-purple/22 border-palette-purple"
        : "bg-palette-cyan/24 border-palette-cyan",
    );
  }
  if (kind === "llm") return `${base} bg-palette-purple/16 border-palette-purple/55`;
  return `${base} bg-palette-cyan/16 border-palette-cyan/55`;
};
