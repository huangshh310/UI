import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type BreakdownChartSurface = "clean" | "classic";

export type BreakdownRecord = Record<string, string | number>;

export interface BreakdownDimensionValue {
  value: string;
  label?: string;
  color?: string;
  icon?: ReactNode;
}

export interface BreakdownDimension {
  key: string;
  label: string;
  values: readonly (string | BreakdownDimensionValue)[];
}

export interface BreakdownMeasure {
  key: string;
  label: string;
  unit?: string;
  field?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface BreakdownChartData {
  records: readonly BreakdownRecord[];
  dimensions: readonly BreakdownDimension[];
  measures: readonly BreakdownMeasure[];
}

export interface BreakdownSliceSelection {
  sliceKey: string;
  value: string;
  label: string;
  total: number;
}

export interface BreakdownChartLabels extends DataStateLabels {
  title: string;
  measure: string;
  slice: string;
  segment: string;
  none: string;
  showAll: string;
  noSegmentHint: string;
  pickerOptions: (label: string) => string;
  pickerAria: (label: string, current: string) => string;
  barAria: (label: string, value: string, unit: string) => string;
  tooltipTotal: (value: string, unit: string) => string;
  tableAria: (sliceLabel: string) => string;
  legendAria: (segmentLabel: string) => string;
  legendFallback: string;
  measureFallback: string;
  sliceFallback: string;
}

export interface BreakdownChartBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  measure?: string;
  defaultMeasure?: string;
  onMeasureChange?: (key: string) => void;
  slice?: string;
  defaultSlice?: string;
  onSliceChange?: (key: string) => void;
  segment?: string;
  defaultSegment?: string;
  onSegmentChange?: (key: string) => void;
  hiddenSegments?: readonly string[];
  defaultHiddenSegments?: readonly string[];
  onHiddenSegmentsChange?: (segments: string[]) => void;
  onSliceSelect?: (selection: BreakdownSliceSelection) => void;
  surface?: BreakdownChartSurface;
  palette?: readonly string[];
  formatValue?: (value: number) => string;
  labels?: Partial<BreakdownChartLabels>;
}

export type BreakdownChartProps<TSource = BreakdownChartData> = BreakdownChartBaseProps &
  DataSourceProps<BreakdownChartData, TSource>;
