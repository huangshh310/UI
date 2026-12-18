"use client";

import type { RateLimitMetric } from "./rate-limit-planner.types.js";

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
}

function PoolSegmented({
  poolTabs,
  activePoolId,
  onSelectPool,
}: Pick<RateLimitControlsBarProps, "poolTabs" | "activePoolId" | "onSelectPool">) {
  if (poolTabs.length < 2) return null;
  return (
    <fieldset data-slot="rate-limit-planner-seg" aria-label="配额池" className="m-0 border-0">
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
              <span className="sr-only">超限</span>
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
  onSelectMetric,
}: Pick<RateLimitControlsBarProps, "metricTabs" | "activeMetric" | "onSelectMetric">) {
  if (metricTabs.length < 2) return null;
  return (
    <fieldset data-slot="rate-limit-planner-seg" aria-label="限流维度" className="m-0 border-0">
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
              <span className="sr-only">超限</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  );
}

function DaySegmented({
  today,
  onSelectToday,
}: {
  today: "weekdays" | "weekend";
  onSelectToday: (day: "weekdays" | "weekend") => void;
}) {
  return (
    <fieldset data-slot="rate-limit-planner-seg" aria-label="日历视角" className="m-0 border-0">
      <button
        type="button"
        aria-pressed={today === "weekdays"}
        onClick={() => onSelectToday("weekdays")}
      >
        工作日
      </button>
      <button
        type="button"
        aria-pressed={today === "weekend"}
        onClick={() => onSelectToday("weekend")}
      >
        周末
      </button>
    </fieldset>
  );
}

function ScaleSegmented({
  capacityScales,
  capacityScale,
  onSelectScale,
}: {
  capacityScales: readonly number[];
  capacityScale: number;
  onSelectScale: (scale: number) => void;
}) {
  return (
    <fieldset data-slot="rate-limit-planner-seg" aria-label="限额倍率模拟" className="m-0 border-0">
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
}: Pick<
  RateLimitControlsBarProps,
  "showDayToggle" | "today" | "onSelectToday" | "capacityScales" | "capacityScale" | "onSelectScale"
>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showDayToggle && <DaySegmented today={today} onSelectToday={onSelectToday} />}
      {capacityScales && capacityScales.length > 1 && (
        <ScaleSegmented
          capacityScales={capacityScales}
          capacityScale={capacityScale}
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
          onSelectPool={props.onSelectPool}
        />
        <MetricSegmented
          metricTabs={props.metricTabs}
          activeMetric={props.activeMetric}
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
      />
    </div>
  );
}
