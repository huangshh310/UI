"use client";

import { BarChart3, Calendar, Download, TrendingDown, TrendingUp } from "lucide-react";
import { useId } from "react";
import {
  formatAnalyticsDelta,
  formatAnalyticsKpiValue,
  resolveAnalyticsDirection,
} from "./analytics-screen.a-model.js";
import type {
  AnalyticsKpiItem,
  AnalyticsPeriodOption,
  AnalyticsScreenLabels,
} from "./analytics-screen.types.js";
import {
  analyticsDeltaBadgeVariants,
  analyticsHeaderClass,
  analyticsPrimaryBtnClass,
  analyticsSelectClass,
} from "./analytics-screen.variants.js";

const AnalyticsPeriodSelect = ({
  periods,
  selectedPeriod,
  label,
  onPeriodChange,
}: {
  periods: readonly AnalyticsPeriodOption[];
  selectedPeriod: string;
  label: string;
  onPeriodChange: (periodId: string) => void;
}) => {
  const periodId = useId();
  if (periods.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={periodId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        <Calendar className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </label>
      <select
        id={periodId}
        value={selectedPeriod}
        onChange={(event) => onPeriodChange(event.target.value)}
        className={analyticsSelectClass}
      >
        {periods.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const AnalyticsKpiCard = ({
  item,
  formatValue,
}: {
  item: AnalyticsKpiItem;
  formatValue?: (val: number) => string;
}) => {
  const direction = resolveAnalyticsDirection(item.deltaPercent);
  return (
    <article
      data-slot="analytics-kpi-card"
      className="box-border flex min-w-0 flex-col gap-2 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11.5px] font-medium text-muted-foreground">
          {item.label}
        </span>
        <span className={analyticsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatAnalyticsDelta(item.deltaPercent)}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatAnalyticsKpiValue(item, formatValue)}
        </span>
        {item.comparisonLabel && (
          <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
            {item.comparisonLabel}
          </span>
        )}
      </div>
    </article>
  );
};

export interface AnalyticsKpiGridProps {
  kpis: readonly AnalyticsKpiItem[];
  sectionLabel: string;
  formatValue?: (val: number) => string;
}

export const AnalyticsKpiGrid = ({ kpis, sectionLabel, formatValue }: AnalyticsKpiGridProps) => {
  if (kpis.length === 0) return null;
  return (
    <section
      aria-label={sectionLabel}
      data-slot="analytics-kpi-grid"
      className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[960px]:grid-cols-4"
    >
      {kpis.map((item) => (
        <AnalyticsKpiCard key={item.id} item={item} formatValue={formatValue} />
      ))}
    </section>
  );
};

export interface AnalyticsHeaderProps {
  title?: string;
  subtitle?: string;
  periods: readonly AnalyticsPeriodOption[];
  selectedPeriod: string;
  labels: AnalyticsScreenLabels;
  onPeriodChange: (periodId: string) => void;
  onExportReport: () => void;
}

export const AnalyticsHeader = (props: AnalyticsHeaderProps) => (
  <header data-slot="analytics-header" className={analyticsHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <BarChart3 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <AnalyticsPeriodSelect
        periods={props.periods}
        selectedPeriod={props.selectedPeriod}
        label={props.labels.periodFilterLabel}
        onPeriodChange={props.onPeriodChange}
      />
      <button
        type="button"
        data-slot="analytics-export-btn"
        onClick={props.onExportReport}
        className={analyticsPrimaryBtnClass}
      >
        <Download className="size-3.5" aria-hidden="true" />
        {props.labels.exportReportAction}
      </button>
    </div>
  </header>
);
