"use client";

import { cn } from "@matt-ui/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useId } from "react";
import { NumberFlow } from "../number-flow/index.js";
import { buildSparklinePath, clampGoalPct } from "./stats-overview-block.model.js";
import type {
  StatsMetricTone,
  StatsOverviewItem,
  StatsOverviewVariant,
  StatsPeriodOption,
} from "./stats-overview-block.types.js";
import {
  STATS_BAR_TONE_CLASS,
  STATS_CARD_CLASS,
  STATS_SPARK_TONE_CLASS,
  STATS_TREND_BADGE_CLASS,
} from "./stats-overview-block.variants.js";

/** 全宽平滑面积微图，配合 non-scaling-stroke 保证任意列宽下零溢出且线条匀称 */
export const AreaSparkline = ({ path, tone }: { path: string; tone: StatsMetricTone }) => {
  const gradId = useId();
  if (!path) return null;
  const areaPath = `${path} L120 32 L0 32 Z`;
  return (
    <div data-slot="stats-metric-sparkline" className="w-full overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 120 32"
        preserveAspectRatio="none"
        className={cn("block h-8 w-full overflow-hidden", STATS_SPARK_TONE_CLASS[tone])}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
};

export const PeriodSwitcher = ({
  periods,
  period,
  groupLabel,
  onSelect,
}: {
  periods: readonly StatsPeriodOption[];
  period: string;
  groupLabel: string;
  onSelect: (next: string) => void;
}) => {
  if (periods.length === 0) return null;
  return (
    <fieldset
      data-slot="stats-overview-periods"
      aria-label={groupLabel}
      className="m-0 inline-flex h-8 items-center gap-0.5 rounded-lg border border-solid border-border bg-muted/70 p-0.5"
    >
      {periods.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={period === id}
          onClick={() => onSelect(id)}
          className={cn(
            "inline-flex h-full cursor-pointer items-center justify-center rounded-md border-0 px-2.5 font-sans text-xs font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            period === id
              ? "bg-card text-foreground shadow-xs"
              : "bg-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
};

const MetricValueRow = ({
  item,
  tone,
  formatValue,
}: {
  item: StatsOverviewItem;
  tone: StatsMetricTone;
  formatValue?: (value: number, item: StatsOverviewItem) => string;
}) => {
  const TrendIcon = item.direction === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="flex min-w-0 flex-col items-start gap-1.5">
      {formatValue ? (
        <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatValue(item.value, item)}
        </span>
      ) : (
        <NumberFlow
          value={item.value}
          prefix={item.prefix}
          suffix={item.suffix}
          format={{ maximumFractionDigits: 0 }}
          className="text-2xl font-semibold tracking-tight text-foreground tabular-nums"
        />
      )}
      {item.delta && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-0.5 rounded-md border border-solid px-1.5 py-0.5 font-mono text-[11px] leading-tight font-medium tabular-nums",
            STATS_TREND_BADGE_CLASS[tone],
          )}
        >
          <TrendIcon aria-hidden="true" className="size-3" />
          <span>{item.delta}</span>
        </span>
      )}
    </div>
  );
};

const MetricGoalFooter = ({
  item,
  tone,
  compareLabel,
}: {
  item: StatsOverviewItem;
  tone: StatsMetricTone;
  compareLabel: string;
}) => {
  const hasGoal = item.goalPct !== undefined || Boolean(item.goalLabel);
  if (!hasGoal) return null;
  const pct = clampGoalPct(item.goalPct);
  return (
    <div className="flex flex-col gap-1.5 border-t border-solid border-border/70 pt-3">
      {item.goalPct !== undefined && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
              STATS_BAR_TONE_CLASS[tone],
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums">
        <span className="truncate font-mono">{item.goalLabel ?? `${pct}%`}</span>
        <span className="shrink-0">{item.compareLabel ?? compareLabel}</span>
      </div>
    </div>
  );
};

export interface MetricCardProps {
  item: StatsOverviewItem;
  compareLabel: string;
  variant: StatsOverviewVariant;
  compact: boolean;
  formatValue?: (value: number, item: StatsOverviewItem) => string;
  onSelect?: (item: StatsOverviewItem) => void;
}

export const MetricCard = ({
  item,
  compareLabel,
  variant,
  compact,
  formatValue,
  onSelect,
}: MetricCardProps) => {
  const tone = item.tone ?? "positive";
  const sparkPath = buildSparklinePath(item.sparkline);
  const cardClass = cn(
    "flex min-w-0 flex-col justify-between overflow-hidden text-start",
    compact ? "gap-3 p-4" : "gap-3.5 p-4 @4xl:p-5",
    STATS_CARD_CLASS[variant],
    onSelect &&
      "w-full cursor-pointer appearance-none font-sans focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  );
  const inner = (
    <>
      <div className="flex w-full items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-muted-foreground">{item.label}</span>
        {item.icon && (
          <span aria-hidden="true" className="shrink-0 text-muted-foreground">
            {item.icon}
          </span>
        )}
      </div>
      <MetricValueRow item={item} tone={tone} formatValue={formatValue} />
      <AreaSparkline path={sparkPath} tone={tone} />
      {!compact && <MetricGoalFooter item={item} tone={tone} compareLabel={compareLabel} />}
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        data-slot="stats-metric-card"
        onClick={() => onSelect(item)}
        className={cardClass}
      >
        {inner}
      </button>
    );
  }

  return (
    <div data-slot="stats-metric-card" className={cardClass}>
      {inner}
    </div>
  );
};
