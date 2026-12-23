"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import {
  formatBrandRegionDelta,
  formatBrandRegionValue,
  readBrandRegionMetricDelta,
  readBrandRegionMetricValue,
  resolveBrandBarTone,
  resolveBrandDeltaDirection,
} from "./brand-regions-screen.a-model.js";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionsScreenLabels,
} from "./brand-regions-screen.types.js";
import {
  brandRegionsBarFillVariants,
  brandRegionsCardClass,
  brandRegionsDeltaBadgeVariants,
  brandRegionsRowVariants,
} from "./brand-regions-screen.variants.js";

const BrandRegionRankProgress = ({
  name,
  rawVal,
  maxValue,
  formattedVal,
  barTone,
  labels,
}: {
  name: string;
  rawVal: number;
  maxValue: number;
  formattedVal: string;
  barTone: "primary" | "success" | "warning" | "destructive";
  labels: BrandRegionsScreenLabels;
}) => {
  const widthPct = Math.max(6, Math.min(100, Math.round((rawVal / maxValue) * 100)));
  return (
    <div className="flex items-center gap-2">
      <progress
        value={rawVal}
        max={maxValue}
        aria-label={labels.shareBarAriaLabel(name, formattedVal)}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary"
      >
        <div
          style={{ width: `${widthPct}%` }}
          className={brandRegionsBarFillVariants({ tone: barTone })}
        />
      </div>
    </div>
  );
};

interface BrandRegionRankRowProps {
  region: BrandRegionItem;
  rank: number;
  metric: BrandRegionMetric;
  metricLabel: string;
  maxValue: number;
  selected: boolean;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (region: BrandRegionItem) => void;
}

const BrandRegionRankMeta = ({
  rank,
  region,
  formattedVal,
  delta,
}: {
  rank: number;
  region: BrandRegionItem;
  formattedVal: string;
  delta: number;
}) => {
  const direction = resolveBrandDeltaDirection(delta);
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-secondary font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
          {rank}
        </span>
        <span className="truncate text-xs font-semibold text-foreground">{region.name}</span>
        <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          {region.code}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2 tabular-nums">
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formattedVal}
        </span>
        <span className={brandRegionsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatBrandRegionDelta(delta)}
        </span>
      </div>
    </div>
  );
};

const BrandRegionRankRow = (props: BrandRegionRankRowProps) => {
  const rawVal = readBrandRegionMetricValue(props.region, props.metric);
  const delta = readBrandRegionMetricDelta(props.region, props.metric);
  const formattedVal = formatBrandRegionValue(rawVal, props.formatValue);
  const barTone = resolveBrandBarTone(props.metric, rawVal);

  return (
    <li className="[&:last-child>button]:border-b-0">
      <button
        type="button"
        aria-pressed={props.selected}
        aria-label={props.labels.leaderboardRowAriaLabel(
          props.rank,
          props.region.name,
          props.metricLabel,
          formattedVal,
        )}
        data-slot="brand-regions-rank-row"
        onClick={() => props.onSelect(props.region)}
        className={brandRegionsRowVariants({ selected: props.selected })}
      >
        <BrandRegionRankMeta
          rank={props.rank}
          region={props.region}
          formattedVal={formattedVal}
          delta={delta}
        />
        <BrandRegionRankProgress
          name={props.region.name}
          rawVal={rawVal}
          maxValue={props.maxValue}
          formattedVal={formattedVal}
          barTone={barTone}
          labels={props.labels}
        />
      </button>
    </li>
  );
};

export interface BrandRegionsLeaderboardProps {
  regions: readonly BrandRegionItem[];
  metric: BrandRegionMetric;
  metricLabel: string;
  selectedRegionId: string;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}

export const BrandRegionsLeaderboard = (props: BrandRegionsLeaderboardProps) => {
  const maxValue = Math.max(
    1,
    ...props.regions.map((item) => readBrandRegionMetricValue(item, props.metric)),
  );
  return (
    <section data-slot="brand-regions-leaderboard" className={brandRegionsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <h2 className="m-0 text-[13px] font-semibold text-foreground">
          {props.labels.leaderboardHeading} · {props.metricLabel}
        </h2>
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
          {props.labels.leaderboardCount(String(props.regions.length))}
        </span>
      </div>
      <ol className="m-0 flex list-none flex-col bg-card p-0">
        {props.regions.map((region, index) => (
          <BrandRegionRankRow
            key={region.id}
            region={region}
            rank={index + 1}
            metric={props.metric}
            metricLabel={props.metricLabel}
            maxValue={maxValue}
            selected={region.id === props.selectedRegionId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectRegion}
          />
        ))}
      </ol>
    </section>
  );
};
