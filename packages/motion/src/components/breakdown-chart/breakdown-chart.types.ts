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

export interface BreakdownChartProps extends Omit<ComponentProps<"div">, "children"> {
  records: readonly BreakdownRecord[];
  dimensions: readonly BreakdownDimension[];
  measures: readonly BreakdownMeasure[];
  title?: string;
  defaultMeasure?: string;
  defaultSlice?: string;
  defaultSegment?: string;
  surface?: BreakdownChartSurface;
}
