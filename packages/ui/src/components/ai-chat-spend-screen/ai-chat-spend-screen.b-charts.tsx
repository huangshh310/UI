"use client";

/**
 * AiChatSpendScreen 摘要 KPI、供应商/模型开销占比与周度消耗趋势图部件。
 */
import { useMemo } from "react";
import {
  computeSpendTrendGeometry,
  SPEND_CHART_H,
  SPEND_CHART_W,
} from "./ai-chat-spend-screen.a-model.js";
import type {
  AiChatSpendScreenLabels,
  SpendAllocationItem,
  SpendBreakdownDimension,
  SpendSimulationResult,
} from "./ai-chat-spend-screen.types.js";
import { spendTabButtonClass } from "./ai-chat-spend-screen.variants.js";

export const SpendSummaryStrip = ({
  result,
  labels,
  formatValue,
}: {
  result: SpendSimulationResult;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <div data-slot="spend-summary-strip" className="grid grid-cols-2 gap-2.5 @[620px]:grid-cols-4">
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3">
      <span className="text-[11px] text-muted-foreground">{labels.baselineMetric}</span>
      <span className="text-sm font-semibold text-foreground tabular-nums">
        {formatValue(result.baselineMonthly)}
      </span>
    </div>
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3">
      <span className="text-[11px] text-muted-foreground">{labels.projectedMetric}</span>
      <span className="text-sm font-semibold text-info tabular-nums">
        {formatValue(result.projectedMonthly)}
      </span>
    </div>
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3">
      <span className="text-[11px] text-muted-foreground">{labels.monthlySavingsMetric}</span>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span data-slot="spend-monthly-savings" className="text-sm font-semibold text-success">
          {formatValue(result.monthlySavings)}
        </span>
        <span className="rounded-full bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">
          -{result.savingsPercent.toFixed(1)}%
        </span>
      </div>
    </div>
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3">
      <span className="text-[11px] text-muted-foreground">{labels.annualSavingsMetric}</span>
      <span className="text-sm font-semibold text-foreground tabular-nums">
        {formatValue(result.annualSavings)}
      </span>
    </div>
  </div>
);

const AllocationRow = ({
  item,
  formatValue,
}: {
  item: SpendAllocationItem;
  formatValue: (v: number) => string;
}) => {
  const pct = Math.min(100, Math.max(0, item.share));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-foreground">{item.name}</span>
          {item.dimension === "model" && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {item.provider}
            </span>
          )}
          {item.requestsLabel && (
            <span className="hidden text-[11px] text-muted-foreground @[480px]:inline">
              {item.requestsLabel}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 tabular-nums">
          <span className="font-semibold text-foreground">{formatValue(item.spend)}</span>
          <span className="w-10 text-right text-muted-foreground">{pct.toFixed(1)}%</span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-fast)"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export interface SpendBreakdownCardProps {
  allocations: readonly SpendAllocationItem[];
  dimension: SpendBreakdownDimension;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
  onDimensionChange: (dimension: SpendBreakdownDimension) => void;
}

const SpendDimensionTabs = ({
  dimension,
  labels,
  onChange,
}: {
  dimension: SpendBreakdownDimension;
  labels: AiChatSpendScreenLabels;
  onChange: (dimension: SpendBreakdownDimension) => void;
}) => (
  <div
    role="tablist"
    aria-label={labels.breakdownTabsLabel}
    className="inline-flex items-center gap-0.5 rounded-lg bg-secondary p-0.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={dimension === "provider"}
      onClick={() => onChange("provider")}
      className={spendTabButtonClass}
    >
      {labels.providerTab}
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={dimension === "model"}
      onClick={() => onChange("model")}
      className={spendTabButtonClass}
    >
      {labels.modelTab}
    </button>
  </div>
);

export const SpendBreakdownCard = ({
  allocations,
  dimension,
  labels,
  formatValue,
  onDimensionChange,
}: SpendBreakdownCardProps) => {
  const filtered = useMemo(() => {
    const matched = allocations.filter((item) => item.dimension === dimension);
    return matched.length > 0 ? matched : allocations;
  }, [allocations, dimension]);

  return (
    <div
      data-slot="spend-breakdown-card"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-foreground">{labels.breakdownHeading}</h3>
        <SpendDimensionTabs dimension={dimension} labels={labels} onChange={onDimensionChange} />
      </div>
      <div className="flex flex-col gap-2.5">
        {filtered.map((item) => (
          <AllocationRow key={item.id} item={item} formatValue={formatValue} />
        ))}
      </div>
    </div>
  );
};

type SpendTrendGeo = ReturnType<typeof computeSpendTrendGeometry>;

const SpendTrendTicks = ({
  ticks,
  formatValue,
}: {
  ticks: SpendTrendGeo["ticks"];
  formatValue: (v: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={46}
          x2={SPEND_CHART_W - 16}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeWidth={1}
        />
        <text
          x={40}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatValue(tick.value)}
        </text>
      </g>
    ))}
  </>
);

const SpendTrendDots = ({ points }: { points: SpendTrendGeo["points"] }) => (
  <>
    {points.map((pt) => (
      <g key={pt.id}>
        <circle cx={pt.x} cy={pt.actualY} r={3} fill="var(--ui-primary)" />
        <circle
          cx={pt.x}
          cy={pt.optimizedY}
          r={3}
          fill="var(--ui-card)"
          stroke="var(--ui-success)"
          strokeWidth={2}
        />
        <text
          x={pt.x}
          y={SPEND_CHART_H - 7}
          textAnchor="middle"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {pt.week}
        </text>
      </g>
    ))}
  </>
);

const SpendTrendSvg = ({
  geo,
  ariaLabel,
  formatValue,
}: {
  geo: SpendTrendGeo;
  ariaLabel: string;
  formatValue: (v: number) => string;
}) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${SPEND_CHART_W} ${SPEND_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <SpendTrendTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.savingsBand && (
        <polygon points={geo.savingsBand} fill="var(--ui-success)" fillOpacity={0.14} />
      )}
      <path
        d={geo.actualPath}
        fill="none"
        stroke="var(--ui-primary)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d={geo.optimizedPath}
        fill="none"
        stroke="var(--ui-success)"
        strokeWidth={2.2}
        strokeDasharray="5 4"
        strokeLinecap="round"
      />
      <SpendTrendDots points={geo.points} />
    </svg>
  </figure>
);

export const SpendTrendChart = ({
  result,
  labels,
  formatValue,
}: {
  result: SpendSimulationResult;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const geo = useMemo(
    () => computeSpendTrendGeometry(result.projectedWeekly),
    [result.projectedWeekly],
  );

  return (
    <div
      data-slot="spend-trend-chart"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-foreground">{labels.trendHeading}</h3>
        <div className="flex items-center gap-3.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-primary" />
            {labels.actualSeries}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-0.5 w-3.5 border-t border-dashed border-success"
            />
            {labels.optimizedSeries}
          </span>
        </div>
      </div>
      <SpendTrendSvg geo={geo} ariaLabel={labels.trendChartLabel} formatValue={formatValue} />
    </div>
  );
};
