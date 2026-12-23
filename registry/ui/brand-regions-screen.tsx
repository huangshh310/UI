// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Calendar,
  Globe2,
  MapPin,
  PieChart,
  Smile,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const brandRegionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const brandRegionsMetricTabVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const brandRegionsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const brandRegionsRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 border-0 border-b border-border/50 px-4 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsPinVariants = cva(
  "box-border inline-flex -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-primary text-primary-foreground shadow-xs",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] hover:bg-secondary/80",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const brandRegionsBarFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const brandRegionsHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const brandRegionsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card px-4 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-6 @[640px]:py-5";

export const brandRegionsCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const brandRegionsSelectClass =
  "box-border h-7 min-w-[116px] cursor-pointer rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type BrandRegionMetric = "visibility" | "shareOfVoice" | "sentiment";

export interface BrandRegionRangeOption {
  id: string;
  label: string;
}

export interface BrandRegionItem {
  id: string;
  code: string;
  name: string;
  group?: string;
  visibility: number;
  visibilityDelta: number;
  shareOfVoice: number;
  shareOfVoiceDelta: number;
  sentiment: number;
  sentimentDelta: number;
  mentions?: number;
  x?: number;
  y?: number;
}

export interface BrandRegionsScreenData {
  title?: string;
  subtitle?: string;
  brandName?: string;
  ranges?: readonly BrandRegionRangeOption[];
  defaultRange?: string;
  regions: readonly BrandRegionItem[];
}

export interface BrandRegionsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  metricGroupLabel: string;
  visibilityMetric: string;
  shareOfVoiceMetric: string;
  sentimentMetric: string;
  rangeFilterLabel: string;
  globalAvgLabel: string;
  topRegionLabel: string;
  coveredRegionsLabel: string;
  mapHeading: string;
  mapSubtitle: string;
  mapAriaLabel: string;
  legendLowLabel: string;
  legendHighLabel: string;
  selectedRegionTitle: string;
  mentionsLabel: string;
  leaderboardHeading: string;
  leaderboardCount: (count: string) => string;
  rankPrefix: string;
  regionMarkerAriaLabel: (name: string, metricLabel: string, value: string) => string;
  leaderboardRowAriaLabel: (
    rank: number,
    name: string,
    metricLabel: string,
    value: string,
  ) => string;
  shareBarAriaLabel: (name: string, value: string) => string;
}

export interface BrandRegionsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  metric?: BrandRegionMetric;
  defaultMetric?: BrandRegionMetric;
  range?: string;
  defaultRange?: string;
  selectedRegionId?: string;
  defaultSelectedRegionId?: string;
  onMetricChange?: (metric: BrandRegionMetric) => void;
  onRangeChange?: (rangeId: string) => void;
  onSelectRegion?: (region: BrandRegionItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<BrandRegionsScreenLabels>;
}

export type BrandRegionsScreenProps<TSource = BrandRegionsScreenData> =
  BrandRegionsScreenBaseProps & DataSourceProps<BrandRegionsScreenData, TSource>;
const BRAND_MAP_VIEWBOX_W = 800;
const BRAND_MAP_VIEWBOX_H = 380;

interface BrandMapShape {
  id: string;
  path: string;
  x: number;
  y: number;
}

const BRAND_MAP_BACKDROP_PATHS: readonly string[] = [
  "M378 192 L444 190 L470 232 L456 298 L422 332 L396 294 L374 238 Z",
  "M454 58 L698 54 L728 96 L686 112 L582 110 L466 106 Z",
  "M144 186 L204 186 L218 220 L186 226 L154 208 Z",
];

const BRAND_MAP_SHAPES: readonly BrandMapShape[] = [
  {
    id: "ca",
    path: "M96 64 L168 44 L246 52 L262 96 L232 116 L108 114 Z",
    x: 176,
    y: 78,
  },
  {
    id: "us",
    path: "M108 120 L238 120 L246 164 L208 182 L134 180 L102 156 Z",
    x: 172,
    y: 150,
  },
  {
    id: "br",
    path: "M218 222 L280 226 L308 266 L276 326 L238 318 L214 268 Z",
    x: 260,
    y: 272,
  },
  {
    id: "gb",
    path: "M342 94 L368 92 L372 124 L344 126 Z",
    x: 356,
    y: 108,
  },
  {
    id: "se",
    path: "M408 50 L458 52 L454 96 L414 98 Z",
    x: 436,
    y: 72,
  },
  {
    id: "fr",
    path: "M358 130 L398 128 L400 166 L360 164 Z",
    x: 378,
    y: 148,
  },
  {
    id: "de",
    path: "M404 110 L448 110 L452 150 L404 150 Z",
    x: 428,
    y: 130,
  },
  {
    id: "ae",
    path: "M468 168 L532 168 L538 214 L480 218 Z",
    x: 504,
    y: 192,
  },
  {
    id: "in",
    path: "M544 166 L598 168 L590 236 L556 232 Z",
    x: 572,
    y: 202,
  },
  {
    id: "cn",
    path: "M594 114 L686 116 L688 184 L604 186 Z",
    x: 640,
    y: 150,
  },
  {
    id: "jp",
    path: "M698 126 L736 128 L732 178 L700 174 Z",
    x: 716,
    y: 152,
  },
  {
    id: "sg",
    path: "M606 208 L678 212 L674 256 L614 254 Z",
    x: 644,
    y: 234,
  },
  {
    id: "au",
    path: "M656 276 L748 276 L754 338 L664 340 Z",
    x: 704,
    y: 308,
  },
];

const DEFAULT_BRAND_REGIONS_LABELS: BrandRegionsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "品牌全球地域表现",
  defaultSubtitle: "按国家与地区监测品牌在 AI 回答中的可见度、声量份额与情感倾向分布。",
  metricGroupLabel: "地域分析指标视角",
  visibilityMetric: "可见度",
  shareOfVoiceMetric: "声量份额",
  sentimentMetric: "情感倾向",
  rangeFilterLabel: "时间范围",
  globalAvgLabel: "全球均值",
  topRegionLabel: "领先地区",
  coveredRegionsLabel: "监测区域",
  mapHeading: "全球地域热力分布",
  mapSubtitle: "点击地图国家标记或右侧榜单行，双向聚焦区域指标详情",
  mapAriaLabel: "品牌在 AI 回答中的全球地域表现交互地图",
  legendLowLabel: "较低",
  legendHighLabel: "较高",
  selectedRegionTitle: "当前聚焦地区",
  mentionsLabel: "引用次数",
  leaderboardHeading: "国家与地区排行榜",
  leaderboardCount: (count) => `共 ${count} 个区域`,
  rankPrefix: "#",
  regionMarkerAriaLabel: (name, metricLabel, value) => `${name}，${metricLabel} ${value}`,
  leaderboardRowAriaLabel: (rank, name, metricLabel, value) =>
    `第 ${rank} 名 ${name}，${metricLabel} ${value}`,
  shareBarAriaLabel: (name, value) => `${name} 指标占比 ${value}`,
};

const isBrandRegionsDataEmpty = (data?: BrandRegionsScreenData): boolean =>
  !data || data.regions.length === 0;

const readBrandRegionMetricValue = (region: BrandRegionItem, metric: BrandRegionMetric): number => {
  if (metric === "shareOfVoice") return region.shareOfVoice;
  if (metric === "sentiment") return region.sentiment;
  return region.visibility;
};

const readBrandRegionMetricDelta = (region: BrandRegionItem, metric: BrandRegionMetric): number => {
  if (metric === "shareOfVoice") return region.shareOfVoiceDelta;
  if (metric === "sentiment") return region.sentimentDelta;
  return region.visibilityDelta;
};

const resolveBrandMetricLabel = (
  metric: BrandRegionMetric,
  labels: BrandRegionsScreenLabels,
): string => {
  if (metric === "shareOfVoice") return labels.shareOfVoiceMetric;
  if (metric === "sentiment") return labels.sentimentMetric;
  return labels.visibilityMetric;
};

const formatBrandRegionValue = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : `${value.toFixed(1)}%`;

const formatBrandRegionDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

const resolveBrandDeltaDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

const sortBrandRegionsByMetric = (
  regions: readonly BrandRegionItem[],
  metric: BrandRegionMetric,
): readonly BrandRegionItem[] => {
  const sorted = [...regions];
  sorted.sort(
    (a, b) => readBrandRegionMetricValue(b, metric) - readBrandRegionMetricValue(a, metric),
  );
  return sorted;
};

const resolveBrandMapFill = (
  metric: BrandRegionMetric,
  value: number | undefined,
): { fill: string; opacity: number } => {
  if (value === undefined) return { fill: "var(--ui-muted)", opacity: 0.72 };
  const clamped = Math.max(0, Math.min(100, value));
  const opacity = Number((0.2 + (clamped / 100) * 0.74).toFixed(2));
  if (metric === "sentiment") {
    if (clamped < 45) return { fill: "var(--ui-destructive)", opacity };
    if (clamped < 68) return { fill: "var(--ui-warning)", opacity };
    return { fill: "var(--ui-success)", opacity };
  }
  if (metric === "shareOfVoice") return { fill: "var(--ui-warning)", opacity };
  return { fill: "var(--ui-primary)", opacity };
};

const resolveBrandBarTone = (
  metric: BrandRegionMetric,
  value: number,
): "primary" | "success" | "warning" | "destructive" => {
  if (metric === "sentiment") {
    if (value < 45) return "destructive";
    if (value < 68) return "warning";
    return "success";
  }
  if (metric === "shareOfVoice") return "warning";
  return "primary";
};

const computeBrandRegionsSummary = (
  sorted: readonly BrandRegionItem[],
  metric: BrandRegionMetric,
) => {
  const total = sorted.reduce((acc, item) => acc + readBrandRegionMetricValue(item, metric), 0);
  const average = sorted.length > 0 ? total / sorted.length : 0;
  return { average, leader: sorted[0] ?? null, count: sorted.length };
};

const useBrandRegionsControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripBrandRegionsProps = (
  props: BrandRegionsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    metric: _mt,
    defaultMetric: _dmt,
    range: _rg,
    defaultRange: _drg,
    selectedRegionId: _sri,
    defaultSelectedRegionId: _dsri,
    onMetricChange: _omc,
    onRangeChange: _orc,
    onSelectRegion: _osr,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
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
      className="inline-flex flex-wrap items-center gap-1.5"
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
          {item.icon === "vis" && <Sparkles className="size-3 shrink-0" aria-hidden="true" />}
          {item.icon === "sov" && <PieChart className="size-3 shrink-0" aria-hidden="true" />}
          {item.icon === "sen" && <Smile className="size-3 shrink-0" aria-hidden="true" />}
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
        <Calendar className="size-3 shrink-0" aria-hidden="true" />
        <span className="sr-only @[840px]:not-sr-only">{label}</span>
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

interface BrandRegionsSummaryStripProps {
  average: number;
  leader: BrandRegionItem | null;
  count: number;
  metric: BrandRegionMetric;
  metricLabel: string;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
}

const BrandRegionsSummaryStrip = ({
  average,
  leader,
  count,
  metric,
  metricLabel,
  labels,
  formatValue,
}: BrandRegionsSummaryStripProps) => (
  <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-3">
    <div className="flex flex-col gap-1 rounded-xl bg-card px-4 py-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <span className="text-[11px] text-muted-foreground">
        {labels.globalAvgLabel} · {metricLabel}
      </span>
      <span className="font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {formatBrandRegionValue(average, formatValue)}
      </span>
    </div>
    <div className="flex flex-col gap-1 rounded-xl bg-card px-4 py-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <span className="text-[11px] text-muted-foreground">{labels.topRegionLabel}</span>
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <span className="truncate text-base font-semibold text-foreground">
          {leader ? leader.name : "—"}
        </span>
        {leader && (
          <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums">
            {formatBrandRegionValue(readBrandRegionMetricValue(leader, metric), formatValue)}
          </span>
        )}
      </div>
    </div>
    <div className="flex flex-col gap-1 rounded-xl bg-card px-4 py-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <span className="text-[11px] text-muted-foreground">{labels.coveredRegionsLabel}</span>
      <span className="font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {count}
      </span>
    </div>
  </div>
);

interface BrandRegionsHeaderProps {
  title?: string;
  subtitle?: string;
  brandName?: string;
  metric: BrandRegionMetric;
  ranges: readonly BrandRegionRangeOption[];
  selectedRange: string;
  labels: BrandRegionsScreenLabels;
  onMetricChange: (next: BrandRegionMetric) => void;
  onRangeChange: (next: string) => void;
}

const BrandRegionsHeader = (props: BrandRegionsHeaderProps) => (
  <header data-slot="brand-regions-header" className={brandRegionsHeaderClass}>
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">
        {props.title ?? props.labels.defaultTitle}
      </h2>
      {props.brandName && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
          <Globe2 className="size-3 text-info" aria-hidden="true" />
          {props.brandName}
        </span>
      )}
      {(props.subtitle ?? props.labels.defaultSubtitle) && (
        <span className="hidden truncate text-[11.5px] text-muted-foreground @[1100px]:inline">
          · {props.subtitle ?? props.labels.defaultSubtitle}
        </span>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-2">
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
  </header>
);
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

const BrandSelectedRegionBar = ({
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

interface BrandRegionsMapPanelProps {
  regions: readonly BrandRegionItem[];
  metric: BrandRegionMetric;
  metricLabel: string;
  selectedRegion: BrandRegionItem | null;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}

const BrandRegionsMapPanel = (props: BrandRegionsMapPanelProps) => {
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

interface BrandRegionsLeaderboardProps {
  regions: readonly BrandRegionItem[];
  metric: BrandRegionMetric;
  metricLabel: string;
  selectedRegionId: string;
  labels: BrandRegionsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRegion: (region: BrandRegionItem) => void;
}

const BrandRegionsLeaderboard = (props: BrandRegionsLeaderboardProps) => {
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
const useBrandRegionsControls = <TSource,>(
  props: BrandRegionsScreenProps<TSource>,
  model: BrandRegionsScreenData,
) => {
  const ranges = useMemo(() => model.ranges ?? [], [model.ranges]);
  const [metric, setMetric] = useBrandRegionsControlledState<BrandRegionMetric>(
    props.metric,
    props.defaultMetric ?? "visibility",
    props.onMetricChange,
  );
  const [selectedRange, setSelectedRange] = useBrandRegionsControlledState<string>(
    props.range,
    props.defaultRange ?? model.defaultRange ?? ranges[0]?.id ?? "30d",
    props.onRangeChange,
  );
  const sortedRegions = useMemo(
    () => sortBrandRegionsByMetric(model.regions, metric),
    [metric, model.regions],
  );
  const [selectedRegionId, setSelectedRegionId] = useBrandRegionsControlledState<string>(
    props.selectedRegionId,
    props.defaultSelectedRegionId ?? sortedRegions[0]?.id ?? "",
  );

  return {
    ranges,
    metric,
    setMetric,
    selectedRange,
    setSelectedRange,
    sortedRegions,
    selectedRegionId,
    setSelectedRegionId,
  };
};

const useBrandRegionsState = <TSource,>(props: BrandRegionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<BrandRegionsScreenData, TSource>(props);
  const model = useMemo<BrandRegionsScreenData>(() => adapted ?? { regions: [] }, [adapted]);
  const labels = useMemo<BrandRegionsScreenLabels>(
    () => ({ ...DEFAULT_BRAND_REGIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useBrandRegionsControls(props, model);
  const selectedRegion = useMemo(
    () =>
      controls.sortedRegions.find((item) => item.id === controls.selectedRegionId) ??
      controls.sortedRegions[0] ??
      null,
    [controls.selectedRegionId, controls.sortedRegions],
  );
  const handleSelectRegion = useCallback(
    (region: BrandRegionItem) => {
      controls.setSelectedRegionId(region.id);
      props.onSelectRegion?.(region);
    },
    [controls, props],
  );
  const summary = useMemo(
    () => computeBrandRegionsSummary(controls.sortedRegions, controls.metric),
    [controls.metric, controls.sortedRegions],
  );

  return {
    model,
    labels,
    ...controls,
    metricLabel: resolveBrandMetricLabel(controls.metric, labels),
    selectedRegion,
    handleSelectRegion,
    summary,
    resolvedStatus: resolveDataStatus(props.status, isBrandRegionsDataEmpty(adapted)),
  };
};

const BrandRegionsContentGrid = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useBrandRegionsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={brandRegionsScrollClass}
  >
    <BrandRegionsSummaryStrip
      average={state.summary.average}
      leader={state.summary.leader}
      count={state.summary.count}
      metric={state.metric}
      metricLabel={state.metricLabel}
      labels={state.labels}
      formatValue={formatValue}
    />
    <div className="grid grid-cols-1 gap-4 @[900px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <BrandRegionsMapPanel
        regions={state.model.regions}
        metric={state.metric}
        metricLabel={state.metricLabel}
        selectedRegion={state.selectedRegion}
        labels={state.labels}
        formatValue={formatValue}
        onSelectRegion={state.handleSelectRegion}
      />
      <BrandRegionsLeaderboard
        regions={state.sortedRegions}
        metric={state.metric}
        metricLabel={state.metricLabel}
        selectedRegionId={state.selectedRegion?.id ?? ""}
        labels={state.labels}
        formatValue={formatValue}
        onSelectRegion={state.handleSelectRegion}
      />
    </div>
  </div>
);

const BrandRegionsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useBrandRegionsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <BrandRegionsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      brandName={state.model.brandName}
      metric={state.metric}
      ranges={state.ranges}
      selectedRange={state.selectedRange}
      labels={state.labels}
      onMetricChange={state.setMetric}
      onRangeChange={state.setSelectedRange}
    />
    <BrandRegionsContentGrid state={state} formatValue={formatValue} />
  </div>
);

export const BrandRegionsScreen = <TSource = BrandRegionsScreenData,>(
  props: BrandRegionsScreenProps<TSource>,
) => {
  const state = useBrandRegionsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripBrandRegionsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="brand-regions-screen"
      className={cn(brandRegionsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <BrandRegionsBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
