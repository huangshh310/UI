import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type KpiBoardSurface = "clean" | "classic";

export type KpiValueFormat = "money" | "number";

export interface KpiBoardOption {
  id: string;
  label: string;
}

export interface KpiBoardPoint {
  label: string;
  value: number | null;
}

export interface KpiBoardStatItem {
  id: string;
  label: string;
  format?: KpiValueFormat;
  formatValue?: (value: number) => string;
  lowerIsBetter?: boolean;
  previous: number;
  points: readonly KpiBoardPoint[];
}

export interface KpiBoardOverviewSeries {
  previousTotal?: number;
  current: readonly KpiBoardPoint[];
  previous: readonly KpiBoardPoint[];
}

export interface KpiBoardOverviewData {
  label: string;
  format?: KpiValueFormat;
  segments?: Readonly<Record<string, KpiBoardOverviewSeries>>;
  series?: KpiBoardOverviewSeries;
}

export interface KpiBoardFocusData {
  title: string;
  subtitle?: string;
  metricLabel: string;
  unit: string;
  unitOne?: string;
  previous: number;
  points: readonly KpiBoardPoint[];
}

export interface KpiBoardRangeData {
  stats: readonly KpiBoardStatItem[];
  overview: KpiBoardOverviewData;
  focus: KpiBoardFocusData;
}

export type KpiBoardDataset = Readonly<Record<string, KpiBoardRangeData>>;

export interface KpiBoardAction {
  label: string;
  onClick?: () => void;
}

export interface KpiBoardLabels extends DataStateLabels {
  regionLabel: string;
  dateRangeLabel: string;
  segmentFilterLabel: string;
  deltaUpSr: string;
  deltaDownSr: string;
  sparklineAriaLabel: (metricLabel: string) => string;
}

export interface KpiBoardBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: KpiBoardSurface;
  title?: ReactNode;
  ranges?: readonly KpiBoardOption[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  segments?: readonly KpiBoardOption[];
  segment?: string;
  defaultSegment?: string;
  onSegmentChange?: (id: string) => void;
  compareLabel?: string;
  currentLabel?: string;
  previousLabel?: string;
  formatMoney?: (value: number) => string;
  icon?: ReactNode;
  setup?: KpiBoardAction;
  action?: KpiBoardAction;
  labels?: Partial<KpiBoardLabels>;
}

export type KpiBoardProps<TSource = KpiBoardDataset> = KpiBoardBaseProps &
  DataSourceProps<KpiBoardDataset, TSource>;
