import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type TrendChartVariant = "line" | "area" | "bar" | "sparkline";

export type TrendChartAxis = boolean | "x";

export type TrendChartSurface = "clean" | "classic";

export interface TrendFillConfig {
  /** 面积填充顶部起始不透明度（0–1） */
  opacity?: number;
  /** 面积填充渐隐至透明的竖向位置比例（0.1–1） */
  fade?: number;
}

export interface TrendSeries {
  id?: string;
  label: string;
  values: readonly (number | null)[];
  color?: string;
  /** 标记为上一周期对比序列：折线/面积渲染虚线，柱状图渲染柔灰配对柱 */
  previous?: boolean;
}

export interface TrendChartData {
  labels: readonly string[];
  tooltipLabels?: readonly string[];
  series: readonly TrendSeries[];
}

export interface TrendChartLabels extends DataStateLabels {
  chartAria: string;
  sparklineAria: string;
  noValue: string;
}

export interface TrendChartBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onChange">, DataStatusProps {
  variant?: TrendChartVariant;
  format?: (n: number) => string;
  axisFormat?: (n: number) => string;
  height?: number;
  axis?: TrendChartAxis;
  tooltip?: boolean;
  zero?: boolean;
  index?: number | null;
  defaultIndex?: number;
  onIndexChange?: (index: number | null) => void;
  label?: string;
  fill?: TrendFillConfig;
  surface?: TrendChartSurface;
  labels?: Partial<TrendChartLabels>;
}

export type TrendChartProps<TSource = TrendChartData> = TrendChartBaseProps &
  DataSourceProps<TrendChartData, TSource>;
