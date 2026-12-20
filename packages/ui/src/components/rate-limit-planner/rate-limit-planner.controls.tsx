"use client";

import type { RateLimitMetric, RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

export interface PoolTabSummary {
  id: string;
  label: string;
  peakPct: number;
  over: boolean;
}

export interface MetricTabSummary {
  metric: RateLimitMetric;
  label: string;
  over: boolean;
}

interface RateLimitControlsBarProps {
  poolTabs: readonly PoolTabSummary[];
  activePoolId: string | null;
  onSelectPool: (id: string) => void;
  metricTabs: readonly MetricTabSummary[];
  activeMetric: RateLimitMetric;
  onSelectMetric: (metric: RateLimitMetric) => void;
  showDayToggle: boolean;
  today: "weekdays" | "weekend";
  onSelectToday: (day: "weekdays" | "weekend") => void;
  capacityScales?: readonly number[];
  capacityScale: number;
  onSelectScale: (scale: number) => void;
  labels: RateLimitPlannerLabels;
}

function PoolSegmented({
  poolTabs,
  activePoolId,
  labels,
  onSelectPool,
}: Pick<RateLimitControlsBarProps, "poolTabs" | "activePoolId" | "labels" | "onSelectPool">) {
  if (poolTabs.length < 2) return null;
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.poolGroup}
      className="m-0 border-0"
    >
      {poolTabs.map((pool) => (
        <button
          key={pool.id}
          type="button"
          aria-pressed={activePoolId === pool.id}
          onClick={() => onSelectPool(pool.id)}
        >
          <span>{pool.label}</span>
          <span className="opacity-65">{pool.peakPct}%</span>
          {pool.over && (
            <>
              <i data-slot="rate-limit-planner-dot" aria-hidden="true" />
              <span className="sr-only">{labels.overSrOnly}</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  );
}

function MetricSegmented({
  metricTabs,
  activeMetric,
  labels,
  onSelectMetric,
}: Pick<RateLimitControlsBarProps, "metricTabs" | "activeMetric" | "labels" | "onSelectMetric">) {
  if (metricTabs.length < 2) return null;
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.metricGroup}
      className="m-0 border-0"
    >
      {metricTabs.map((item) => (
        <button
          key={item.metric}
          type="button"
          aria-pressed={activeMetric === item.metric}
          onClick={() => onSelectMetric(item.metric)}
        >
          <span>{item.label}</span>
          {item.over && (
            <>
              <i data-slot="rate-limit-planner-dot" aria-hidden="true" />
              <span className="sr-only">{labels.overSrOnly}</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  );
}

function DaySegmented({
  today,
  labels,
  onSelectToday,
}: {
  today: "weekdays" | "weekend";
  labels: RateLimitPlannerLabels;
  onSelectToday: (day: "weekdays" | "weekend") => void;
}) {
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.dayGroup}
      className="m-0 border-0"
    >
      <button
        type="button"
        aria-pressed={today === "weekdays"}
        onClick={() => onSelectToday("weekdays")}
      >
        {labels.weekdays}
      </button>
      <button
        type="button"
        aria-pressed={today === "weekend"}
        onClick={() => onSelectToday("weekend")}
      >
        {labels.weekend}
      </button>
    </fieldset>
  );
}

function ScaleSegmented({
  capacityScales,
  capacityScale,
  labels,
  onSelectScale,
}: {
  capacityScales: readonly number[];
  capacityScale: number;
  labels: RateLimitPlannerLabels;
  onSelectScale: (scale: number) => void;
}) {
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.scaleGroup}
      className="m-0 border-0"
    >
      {capacityScales.map((scale) => (
        <button
          key={scale}
          type="button"
          aria-pressed={capacityScale === scale}
          onClick={() => onSelectScale(scale)}
        >
          {scale}×
        </button>
      ))}
    </fieldset>
  );
}

function DayAndScaleControls({
  showDayToggle,
  today,
  onSelectToday,
  capacityScales,
  capacityScale,
  onSelectScale,
  labels,
}: Pick<
  RateLimitControlsBarProps,
  | "showDayToggle"
  | "today"
  | "onSelectToday"
  | "capacityScales"
  | "capacityScale"
  | "onSelectScale"
  | "labels"
>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showDayToggle && (
        <DaySegmented today={today} labels={labels} onSelectToday={onSelectToday} />
      )}
      {capacityScales && capacityScales.length > 1 && (
        <ScaleSegmented
          capacityScales={capacityScales}
          capacityScale={capacityScale}
          labels={labels}
          onSelectScale={onSelectScale}
        />
      )}
    </div>
  );
}

export function RateLimitControlsBar(props: RateLimitControlsBarProps) {
  const hasAny =
    props.poolTabs.length > 1 ||
    props.metricTabs.length > 1 ||
    props.showDayToggle ||
    Boolean(props.capacityScales && props.capacityScales.length > 1);
  if (!hasAny) return null;

  return (
    <div data-slot="rate-limit-planner-ctrl">
      <div className="flex flex-wrap items-center gap-2">
        <PoolSegmented
          poolTabs={props.poolTabs}
          activePoolId={props.activePoolId}
          labels={props.labels}
          onSelectPool={props.onSelectPool}
        />
        <MetricSegmented
          metricTabs={props.metricTabs}
          activeMetric={props.activeMetric}
          labels={props.labels}
          onSelectMetric={props.onSelectMetric}
        />
      </div>
      <DayAndScaleControls
        showDayToggle={props.showDayToggle}
        today={props.today}
        onSelectToday={props.onSelectToday}
        capacityScales={props.capacityScales}
        capacityScale={props.capacityScale}
        onSelectScale={props.onSelectScale}
        labels={props.labels}
      />
    </div>
  );
}
