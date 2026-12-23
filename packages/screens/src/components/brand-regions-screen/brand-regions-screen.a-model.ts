import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  BrandRegionItem,
  BrandRegionMetric,
  BrandRegionsScreenBaseProps,
  BrandRegionsScreenData,
  BrandRegionsScreenLabels,
} from "./brand-regions-screen.types.js";

export const BRAND_MAP_VIEWBOX_W = 800;
export const BRAND_MAP_VIEWBOX_H = 380;

export interface BrandMapShape {
  id: string;
  path: string;
  x: number;
  y: number;
}

export const BRAND_MAP_BACKDROP_PATHS: readonly string[] = [
  "M378 192 L444 190 L470 232 L456 298 L422 332 L396 294 L374 238 Z",
  "M454 58 L698 54 L728 96 L686 112 L582 110 L466 106 Z",
  "M144 186 L204 186 L218 220 L186 226 L154 208 Z",
];

export const BRAND_MAP_SHAPES: readonly BrandMapShape[] = [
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

export const DEFAULT_BRAND_REGIONS_LABELS: BrandRegionsScreenLabels = {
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

export const isBrandRegionsDataEmpty = (data?: BrandRegionsScreenData): boolean =>
  !data || data.regions.length === 0;

export const readBrandRegionMetricValue = (
  region: BrandRegionItem,
  metric: BrandRegionMetric,
): number => {
  if (metric === "shareOfVoice") return region.shareOfVoice;
  if (metric === "sentiment") return region.sentiment;
  return region.visibility;
};

export const readBrandRegionMetricDelta = (
  region: BrandRegionItem,
  metric: BrandRegionMetric,
): number => {
  if (metric === "shareOfVoice") return region.shareOfVoiceDelta;
  if (metric === "sentiment") return region.sentimentDelta;
  return region.visibilityDelta;
};

export const resolveBrandMetricLabel = (
  metric: BrandRegionMetric,
  labels: BrandRegionsScreenLabels,
): string => {
  if (metric === "shareOfVoice") return labels.shareOfVoiceMetric;
  if (metric === "sentiment") return labels.sentimentMetric;
  return labels.visibilityMetric;
};

export const formatBrandRegionValue = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : `${value.toFixed(1)}%`);

export const formatBrandRegionDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(1)}%`;
  return `${delta.toFixed(1)}%`;
};

export const resolveBrandDeltaDirection = (delta: number): "up" | "down" | "flat" => {
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
};

export const sortBrandRegionsByMetric = (
  regions: readonly BrandRegionItem[],
  metric: BrandRegionMetric,
): readonly BrandRegionItem[] => {
  const sorted = [...regions];
  sorted.sort(
    (a, b) => readBrandRegionMetricValue(b, metric) - readBrandRegionMetricValue(a, metric),
  );
  return sorted;
};

export const resolveBrandMapFill = (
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

export const resolveBrandBarTone = (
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

export const computeBrandRegionsSummary = (
  sorted: readonly BrandRegionItem[],
  metric: BrandRegionMetric,
) => {
  const total = sorted.reduce((acc, item) => acc + readBrandRegionMetricValue(item, metric), 0);
  const average = sorted.length > 0 ? total / sorted.length : 0;
  return { average, leader: sorted[0] ?? null, count: sorted.length };
};

export const useBrandRegionsControlledState = <T>(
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

export const stripBrandRegionsProps = (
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
