"use client";

import { Calendar, Globe2, PieChart, Smile, Sparkles } from "lucide-react";
import { useId } from "react";
import {
  formatBrandRegionValue,
  readBrandRegionMetricValue,
} from "./brand-regions-screen.a-model.js";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionRangeOption,
  BrandRegionsScreenLabels,
} from "./brand-regions-screen.types.js";
import {
  brandRegionsHeaderClass,
  brandRegionsMetricTabVariants,
  brandRegionsSelectClass,
} from "./brand-regions-screen.variants.js";

const BrandRegionsMetricTabs = ({
  metric,
  labels,
  onMetricChange,
}: {
  metric: BrandRegionMetric;
  labels: BrandRegionsScreenLabels;
  onMetricChange: (next: BrandRegionMetric) => void;
}) => {
  const items: { id: BrandRegionMetric; label: string; icon: "vis" | "sov" | "sen" }[] = [
    { id: "visibility", label: labels.visibilityMetric, icon: "vis" },
    { id: "shareOfVoice", label: labels.shareOfVoiceMetric, icon: "sov" },
    { id: "sentiment", label: labels.sentimentMetric, icon: "sen" },
  ];

  return (
    <div
      role="tablist"
      aria-label={labels.metricGroupLabel}
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={metric === item.id}
          data-slot="brand-regions-metric-tab"
          onClick={() => onMetricChange(item.id)}
          className={brandRegionsMetricTabVariants({ active: metric === item.id })}
        >
          {item.icon === "vis" && <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />}
          {item.icon === "sov" && <PieChart className="size-3.5 shrink-0" aria-hidden="true" />}
          {item.icon === "sen" && <Smile className="size-3.5 shrink-0" aria-hidden="true" />}
          {item.label}
        </button>
      ))}
    </div>
  );
};

const BrandRegionsRangeSelect = ({
  ranges,
  selectedRange,
  label,
  onRangeChange,
}: {
  ranges: readonly BrandRegionRangeOption[];
  selectedRange: string;
  label: string;
  onRangeChange: (next: string) => void;
}) => {
  const rangeSelectId = useId();
  if (ranges.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={rangeSelectId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </label>
      <select
        id={rangeSelectId}
        value={selectedRange}
        onChange={(event) => onRangeChange(event.target.value)}
        className={brandRegionsSelectClass}
      >
        {ranges.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const BrandRegionsSummaryStrip = ({
  average,
  leader,
  count,
  metric,
  metricLabel,
  labels,
  formatValue,
}: {
  average: number;
  leader: BrandRegionItem | null;
  count: number;
  metric: BrandRegionMetric;
  metricLabel: string;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-3">
    <div className="flex flex-col gap-0.5 rounded-xl border border-border bg-background px-3.5 py-2.5">
      <span className="text-[11px] text-muted-foreground">
        {labels.globalAvgLabel} · {metricLabel}
      </span>
      <span className="font-mono text-base font-semibold text-foreground tabular-nums">
        {formatBrandRegionValue(average, formatValue)}
      </span>
    </div>
    <div className="flex flex-col gap-0.5 rounded-xl border border-border bg-background px-3.5 py-2.5">
      <span className="text-[11px] text-muted-foreground">{labels.topRegionLabel}</span>
      <span className="truncate text-base font-semibold text-foreground">
        {leader
          ? `${leader.name} (${formatBrandRegionValue(readBrandRegionMetricValue(leader, metric), formatValue)})`
          : "—"}
      </span>
    </div>
    <div className="flex flex-col gap-0.5 rounded-xl border border-border bg-background px-3.5 py-2.5">
      <span className="text-[11px] text-muted-foreground">{labels.coveredRegionsLabel}</span>
      <span className="font-mono text-base font-semibold text-foreground tabular-nums">
        {count}
      </span>
    </div>
  </div>
);

export interface BrandRegionsHeaderProps {
  title?: string;
  subtitle?: string;
  brandName?: string;
  metric: BrandRegionMetric;
  metricLabel: string;
  ranges: readonly BrandRegionRangeOption[];
  selectedRange: string;
  average: number;
  leader: BrandRegionItem | null;
  count: number;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onMetricChange: (next: BrandRegionMetric) => void;
  onRangeChange: (next: string) => void;
}

export const BrandRegionsHeader = (props: BrandRegionsHeaderProps) => (
  <header data-slot="brand-regions-header" className={brandRegionsHeaderClass}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.brandName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <Globe2 className="size-3 text-info" aria-hidden="true" />
              {props.brandName}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <BrandRegionsMetricTabs
          metric={props.metric}
          labels={props.labels}
          onMetricChange={props.onMetricChange}
        />
        <BrandRegionsRangeSelect
          ranges={props.ranges}
          selectedRange={props.selectedRange}
          label={props.labels.rangeFilterLabel}
          onRangeChange={props.onRangeChange}
        />
      </div>
    </div>
    <BrandRegionsSummaryStrip
      average={props.average}
      leader={props.leader}
      count={props.count}
      metric={props.metric}
      metricLabel={props.metricLabel}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
