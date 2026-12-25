import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type MeteringChartSurface = "clean" | "classic";

export interface MeteringBreakdownPart {
  label: string;
  value: number;
  logo?: ReactNode;
}

export interface MeteringDay {
  label: string;
  value: number;
  breakdown?: readonly MeteringBreakdownPart[];
}

export interface MeteringTotal {
  label: string;
  value: number;
  format?: (n: number) => string;
}

export interface MeteringChartData {
  title: string;
  period?: string;
  days: readonly MeteringDay[];
  totals?: readonly MeteringTotal[];
}

export interface MeteringChartLabels extends DataStateLabels {
  defaultTitle: string;
  live: string;
  other: string;
  plotAriaLabel: (title: string, count: number) => string;
}

export interface MeteringChartBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  live?: boolean;
  badge?: string;
  format?: (n: number) => string;
  axisFormat?: (n: number) => string;
  colors?: readonly string[];
  accent?: string;
  height?: number;
  breakdownLimit?: number;
  activeIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  surface?: MeteringChartSurface;
  labels?: Partial<MeteringChartLabels>;
}

export type MeteringChartProps<TSource = MeteringChartData> = MeteringChartBaseProps &
  DataSourceProps<MeteringChartData, TSource>;
