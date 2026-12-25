import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type KpiChartSurface = "clean" | "classic";

export type KpiDeltaSentiment = "positive" | "negative" | "neutral";

export interface KpiSeries {
  id?: string;
  label: string;
  color?: string;
  values: readonly number[];
}

export interface KpiChartData {
  title: string;
  value: string;
  delta?: number;
  labels: readonly string[];
  tooltipLabels?: readonly string[];
  series: readonly KpiSeries[];
  footer?: string;
}

export interface KpiChartLabels extends DataStateLabels {
  defaultTitle: string;
  plotAria: (title: string) => string;
}

export interface KpiChartBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  format?: (n: number) => string;
  deltaFormat?: (n: number) => string;
  lowerIsBetter?: boolean;
  activeIndex?: number | null;
  defaultIndex?: number;
  onActiveIndexChange?: (index: number | null) => void;
  surface?: KpiChartSurface;
  labels?: Partial<KpiChartLabels>;
}

export type KpiChartProps<TSource = KpiChartData> = KpiChartBaseProps &
  DataSourceProps<KpiChartData, TSource>;
