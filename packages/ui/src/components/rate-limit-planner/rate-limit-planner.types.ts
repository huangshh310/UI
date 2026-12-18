import type { ComponentPropsWithoutRef } from "react";

export type PlannedRunDays = "daily" | "weekdays" | "weekend";
export type RateLimitPlannerSurface = "clean" | "classic";
export type RateLimitMetric = "tpm" | "rpm" | "concurrency";
export type PlannedRunPriority = "high" | "normal" | "low";

export interface PlannedRun {
  id: string;
  name: string;
  start: number;
  peak: number;
  rpm?: number;
  concurrency?: number;
  rise?: number;
  halfLife?: number;
  color?: string;
  days?: PlannedRunDays;
  pool?: string;
  pinned?: boolean;
  priority?: PlannedRunPriority;
  window?: readonly [number, number];
}

export interface RateLimitCheckpoint {
  at: number;
  label: string;
}

export interface RateLimitBlackoutWindow {
  start: number;
  end: number;
  label?: string;
}

export interface RateLimitScheduleSegment {
  from: number;
  limit: number;
}

export interface RateLimitMetricBound {
  limit: number;
  buffer?: number;
}

export interface RateLimitMetricsConfig {
  tpm?: RateLimitMetricBound;
  rpm?: RateLimitMetricBound;
  concurrency?: RateLimitMetricBound;
}

export interface RateLimitPool {
  id: string;
  label: string;
  limit: number;
  buffer?: number;
  color?: string;
}

export interface RateLimitPlannerProps extends Omit<
  ComponentPropsWithoutRef<"section">,
  "title" | "defaultValue"
> {
  runs?: readonly PlannedRun[];
  defaultRuns?: readonly PlannedRun[];
  onRunsChange?: (runs: PlannedRun[]) => void;
  limit: number;
  buffer?: number;
  startHour?: number;
  checkpoint?: RateLimitCheckpoint;
  now?: number;
  actual?: readonly number[];
  today?: "weekdays" | "weekend";
  defaultToday?: "weekdays" | "weekend";
  onTodayChange?: (today: "weekdays" | "weekend") => void;
  showDayToggle?: boolean;
  selected?: string;
  onSelectedChange?: (id: string) => void;
  title?: string;
  surface?: RateLimitPlannerSurface;
  metrics?: RateLimitMetricsConfig;
  activeMetric?: RateLimitMetric;
  defaultMetric?: RateLimitMetric;
  onActiveMetricChange?: (metric: RateLimitMetric) => void;
  pools?: readonly RateLimitPool[];
  activePool?: string;
  defaultPool?: string;
  onActivePoolChange?: (poolId: string) => void;
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  limitSchedule?: readonly RateLimitScheduleSegment[];
  pinnable?: boolean;
  capacityScales?: readonly number[];
  capacityScale?: number;
  defaultCapacityScale?: number;
  onCapacityScaleChange?: (scale: number) => void;
  costPerMillionTokens?: number;
}
