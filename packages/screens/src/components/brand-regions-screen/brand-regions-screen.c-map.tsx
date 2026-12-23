"use client";

import { cn } from "@matt-ui/utils";
import {
  BRAND_MAP_BACKDROP_PATHS,
  BRAND_MAP_SHAPES,
  BRAND_MAP_VIEWBOX_H,
  BRAND_MAP_VIEWBOX_W,
  formatBrandRegionValue,
  readBrandRegionMetricValue,
  resolveBrandMapFill,
} from "./brand-regions-screen.a-model.js";
import { BrandSelectedRegionBar } from "./brand-regions-screen.c-detail.js";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionsScreenLabels,
} from "./brand-regions-screen.types.js";
import { brandRegionsCardClass, brandRegionsPinVariants } from "./brand-regions-screen.variants.js";

const LEGEND_STEPS = [22, 42, 62, 80, 96] as const;

const BrandMapLegend = ({
  metric,
  labels,
}: {
  metric: BrandRegionMetric;
  labels: BrandRegionsScreenLabels;
}) => (
  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
    <span>{labels.legendLowLabel}</span>
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {LEGEND_STEPS.map((step) => {
        const swatch = resolveBrandMapFill(metric, step);
        return (
          <span
            key={step}
            className="size-3 rounded-xs border border-border"
            style={{ backgroundColor: swatch.fill, opacity: swatch.opacity }}
          />
        );
      })}
    </span>
    <span>{labels.legendHighLabel}</span>
  </div>
);

const BrandMapBackdropLayer = () => (
  <>
    {[95, 190, 285].map((y) => (
      <line
        key={y}
        x1={16}
        x2={BRAND_MAP_VIEWBOX_W - 16}
        y1={y}
        y2={y}
        stroke="var(--ui-border)"
        strokeDasharray="3 4"
        strokeWidth={1}
      />
    ))}
    {BRAND_MAP_BACKDROP_PATHS.map((d) => (
      <path
        key={d}
        d={d}
        fill="var(--ui-muted)"
        fillOpacity={0.55}
        stroke="var(--ui-border)"
        strokeWidth={1}
      />
    ))}
  </>
);

const BrandMapSvgCanvas = ({
  metric,
  regionById,
  selectedRegionId,
}: {
  metric: BrandRegionMetric;
  regionById: ReadonlyMap<string, BrandRegionItem>;
  selectedRegionId: string;
}) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${BRAND_MAP_VIEWBOX_W} ${BRAND_MAP_VIEWBOX_H}`}
    className="block h-full w-full"
  >
    <BrandMapBackdropLayer />
    {BRAND_MAP_SHAPES.map((shape) => {
      const region = regionById.get(shape.id);
      const val = region ? readBrandRegionMetricValue(region, metric) : undefined;
      const tone = resolveBrandMapFill(metric, val);
      const isSelected = Boolean(region && region.id === selectedRegionId);
      return (
        <path
          key={shape.id}
          d={shape.path}
          fill={tone.fill}
          fillOpacity={isSelected ? 1 : tone.opacity}
          stroke={isSelected ? "var(--ui-foreground)" : "var(--ui-card)"}
          strokeWidth={isSelected ? 2.5 : 1.25}
          strokeLinejoin="round"
        />
      );
    })}
  </svg>
);

const BrandMapPinButton = (props: {
  region: BrandRegionItem;
  cx: number;
  cy: number;
  metric: BrandRegionMetric;
  metricLabel: string;
  selected: boolean;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}) => {
  const leftPct = (props.cx / BRAND_MAP_VIEWBOX_W) * 100;
  const topPct = (props.cy / BRAND_MAP_VIEWBOX_H) * 100;
  const metricVal = formatBrandRegionValue(
    readBrandRegionMetricValue(props.region, props.metric),
    props.formatValue,
  );
  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.regionMarkerAriaLabel(
        props.region.name,
        props.metricLabel,
        metricVal,
      )}
      data-slot="brand-regions-map-pin"
      onClick={() => props.onSelectRegion(props.region)}
      style={{ left: `${leftPct.toFixed(1)}%`, top: `${topPct.toFixed(1)}%` }}
      className={cn(
        "pointer-events-auto absolute",
        brandRegionsPinVariants({ selected: props.selected }),
      )}
    >
      <span>{props.region.code}</span>
      <span className="tabular-nums">{metricVal}</span>
    </button>
  );
};

const BrandMapMarkers = (props: {
  regions: readonly BrandRegionItem[];
  metric: BrandRegionMetric;
  metricLabel: string;
  selectedRegionId: string;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}) => {
  const shapeById = new Map(BRAND_MAP_SHAPES.map((shape) => [shape.id, shape]));
  return (
    <div className="pointer-events-none absolute inset-0">
      {props.regions.map((region) => {
        const shape = shapeById.get(region.id);
        const cx = region.x ?? shape?.x;
        const cy = region.y ?? shape?.y;
        if (cx === undefined || cy === undefined) return null;
        return (
          <BrandMapPinButton
            key={region.id}
            region={region}
            cx={cx}
            cy={cy}
            metric={props.metric}
            metricLabel={props.metricLabel}
            selected={region.id === props.selectedRegionId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectRegion={props.onSelectRegion}
          />
        );
      })}
    </div>
  );
};

export interface BrandRegionsMapPanelProps {
  regions: readonly BrandRegionItem[];
  metric: BrandRegionMetric;
  metricLabel: string;
  selectedRegion: BrandRegionItem | null;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}

export const BrandRegionsMapPanel = (props: BrandRegionsMapPanelProps) => {
  const regionById = new Map(props.regions.map((item) => [item.id, item]));
  const selectedId = props.selectedRegion?.id ?? "";
  return (
    <section data-slot="brand-regions-map-panel" className={brandRegionsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[13px] font-semibold text-foreground">
            {props.labels.mapHeading}
          </h2>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.mapSubtitle}</p>
        </div>
        <BrandMapLegend metric={props.metric} labels={props.labels} />
      </div>
      <div className="p-4">
        <figure
          aria-label={props.labels.mapAriaLabel}
          className="relative m-0 aspect-[800/380] w-full overflow-hidden rounded-lg bg-secondary/30 shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
        >
          <BrandMapSvgCanvas
            metric={props.metric}
            regionById={regionById}
            selectedRegionId={selectedId}
          />
          <BrandMapMarkers
            regions={props.regions}
            metric={props.metric}
            metricLabel={props.metricLabel}
            selectedRegionId={selectedId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectRegion={props.onSelectRegion}
          />
        </figure>
      </div>
      {props.selectedRegion && (
        <BrandSelectedRegionBar
          region={props.selectedRegion}
          metric={props.metric}
          labels={props.labels}
          formatValue={props.formatValue}
        />
      )}
    </section>
  );
};
