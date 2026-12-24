import { cn } from "@matt-ui/utils";
import type { ClientContextMarkTone, ClientContextStyleVariant } from "./client-context.types.js";

export const CLIENT_CONTEXT_MARK_TONES: Record<ClientContextMarkTone, string> = {
  signal: "bg-signal text-white",
  amber: "bg-warning text-white",
  emerald: "bg-success text-white",
  violet: "bg-(--ui-palette-purple) text-white",
  rose: "bg-(--ui-palette-pink) text-white",
  neutral: "bg-primary text-primary-foreground",
};

export const CLIENT_CONTEXT_SPARK_STROKE: Record<ClientContextMarkTone, string> = {
  signal: "var(--ui-signal)",
  amber: "var(--ui-palette-orange)",
  emerald: "var(--ui-palette-green)",
  violet: "var(--ui-palette-purple)",
  rose: "var(--ui-palette-pink)",
  neutral: "var(--ui-muted-foreground)",
};

export const clientContextRootClass = (variant: ClientContextStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col gap-3 rounded-2xl text-sm text-foreground antialiased",
    variant === "classic"
      ? "bg-card p-5 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.06)]"
      : "bg-transparent p-1",
  );

export const clientContextKpiCardClass = (
  variant: ClientContextStyleVariant,
  focused: boolean,
  dimmed: boolean,
) =>
  cn(
    "group/kpi relative box-border flex min-h-[82px] w-full cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border-0 bg-card px-3.5 py-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border),0_3px_10px_-2px_rgba(0,0,0,0.08)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/20",
    focused && "shadow-[0_0_0_1px_var(--ui-signal)]",
    dimmed && "opacity-45 hover:opacity-80",
  );

export const clientContextPanelClass = (variant: ClientContextStyleVariant) =>
  cn(
    "box-border flex min-w-0 flex-col rounded-2xl bg-card",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const clientContextActionBtnClass =
  "box-border inline-flex h-7.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const clientContextPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const clientContextDeltaBadgeClass = (delta: number) =>
  cn(
    "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums",
    delta > 0 && "bg-success/12 text-success",
    delta < 0 && "bg-destructive/12 text-destructive",
    delta === 0 && "bg-secondary text-muted-foreground",
  );

export const clientContextSwitchTrackClass = (checked: boolean) =>
  cn(
    "relative box-border inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    checked ? "bg-signal" : "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const clientContextSwitchThumbClass = (checked: boolean) =>
  cn(
    "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    checked ? "translate-x-3.5" : "translate-x-0",
  );
