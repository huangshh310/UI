"use client";

import { MapPin } from "lucide-react";
import {
  formatBrandRegionDelta,
  formatBrandRegionValue,
  readBrandRegionMetricDelta,
  resolveBrandDeltaDirection,
} from "./brand-regions-screen.a-model.js";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionsScreenLabels,
} from "./brand-regions-screen.types.js";
import { brandRegionsDeltaBadgeVariants } from "./brand-regions-screen.variants.js";

const BrandSelectedRegionMetrics = ({
  region,
  labels,
  formatValue,
}: {
  region: BrandRegionItem;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const items = [
    { label: labels.visibilityMetric, val: formatBrandRegionValue(region.visibility, formatValue) },
    {
      label: labels.shareOfVoiceMetric,
      val: formatBrandRegionValue(region.shareOfVoice, formatValue),
    },
    { label: labels.sentimentMetric, val: formatBrandRegionValue(region.sentiment, formatValue) },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
      {items.map((item) => (
        <span key={item.label} className="text-muted-foreground">
          {item.label}{" "}
          <strong className="font-mono font-semibold text-foreground">{item.val}</strong>
        </span>
      ))}
      {region.mentions !== undefined && (
        <span className="text-muted-foreground">
          {labels.mentionsLabel}{" "}
          <strong className="font-mono font-semibold text-foreground">
            {new Intl.NumberFormat().format(region.mentions)}
          </strong>
        </span>
      )}
    </div>
  );
};

export const BrandSelectedRegionBar = ({
  region,
  metric,
  labels,
  formatValue,
}: {
  region: BrandRegionItem;
  metric: BrandRegionMetric;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const delta = readBrandRegionMetricDelta(region, metric);
  const direction = resolveBrandDeltaDirection(delta);
  return (
    <div
      data-slot="brand-regions-selected-summary"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 bg-card px-4 py-3"
    >
      <div className="flex items-center gap-2">
        <MapPin className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="text-xs font-semibold text-foreground">{region.name}</span>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          {region.code}
        </span>
        <span className={brandRegionsDeltaBadgeVariants({ direction })}>
          {formatBrandRegionDelta(delta)}
        </span>
      </div>
      <BrandSelectedRegionMetrics region={region} labels={labels} formatValue={formatValue} />
    </div>
  );
};
