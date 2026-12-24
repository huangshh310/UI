import { cn } from "@matt-ui/utils";
import type { MetricsDashboardStyleVariant } from "./metrics-dashboard.types.js";

export const metricsRootClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[900px] min-w-0 flex-col gap-3 text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-3xl bg-secondary/55 p-2 shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "bg-transparent",
  );

export const metricsBarClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "flex flex-wrap items-center justify-between gap-2.5",
    variant === "classic" && "px-2.5 pt-2 pb-1",
  );

export const metricsTitleClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "m-0 text-[15px] leading-6 text-foreground",
    variant === "classic" ? "font-semibold tracking-[-0.01em]" : "font-medium",
  );

export const metricsRangeTrackClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "relative box-border grid w-full grid-cols-3 p-0.5 @[460px]:w-[196px]",
    variant === "classic"
      ? "rounded-[10px] bg-secondary/90 shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
      : "rounded-lg bg-secondary/75",
  );

export const metricsRangeOptionClass = (active: boolean) =>
  cn(
    "relative z-10 box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-8",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const metricsExportBtnClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-9",
    variant === "classic"
      ? "rounded-[10px] shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "rounded-lg shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const metricsKpiCardClass = (variant: MetricsDashboardStyleVariant, active: boolean) =>
  cn(
    "group relative box-border flex min-w-0 flex-col bg-card px-4 py-3.5 text-left transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
    variant === "classic" ? "rounded-2xl" : "rounded-[10px]",
    active
      ? "shadow-[0_0_0_0.5px_var(--ui-border-strong),0_1px_3px_rgba(0,0,0,0.06)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.07)]",
  );

export const metricsKpiValueClass = (active: boolean) =>
  cn(
    "mt-1 text-2xl leading-8 font-medium tracking-[-0.01em] tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
  );

export const metricsDeltaBadgeClass = (good: boolean) =>
  cn(
    "mt-2 inline-flex h-5 w-fit items-center gap-1 rounded-[5px] px-1.5 text-[11px] leading-4 font-medium tabular-nums",
    good ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
  );

export const metricsSurfaceCardClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "box-border flex min-w-0 flex-col bg-card",
    variant === "classic"
      ? "rounded-[20px] shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "rounded-[12px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );

export const metricsKindTrackClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "relative box-border grid grid-cols-2 p-0.5",
    variant === "classic"
      ? "rounded-[9px] bg-secondary/90 shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
      : "rounded-lg bg-secondary/75",
  );

export const metricsListUnitClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "text-muted-foreground",
    variant === "classic"
      ? "text-xs font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.05em] uppercase",
  );
