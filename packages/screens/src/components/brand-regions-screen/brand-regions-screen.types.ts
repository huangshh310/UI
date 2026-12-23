import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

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
