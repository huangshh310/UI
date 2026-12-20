import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type TokenForecastSurface = "clean" | "classic";

export interface ForecastPoint {
  label: string;
  /** 历史实测值 */
  value?: number;
  /** 预测中位数 */
  forecast?: number;
  /** Likely 下界 */
  low?: number;
  /** Likely 上界 */
  high?: number;
  /** X 轴月度刻度标签 */
  tick?: string;
}

export interface ForecastEvent {
  /** 对应 points 中的索引 */
  at: number;
  label: string;
  logo?: ReactNode;
}

export interface ForecastPeriodOption {
  id: string;
  label: string;
}

export interface TokenForecastData {
  points: readonly ForecastPoint[];
  events?: readonly ForecastEvent[];
}

export interface TokenForecastLabels extends DataStateLabels {
  title: string;
  periodGroup: string;
  used: string;
  forecast: string;
  likely: string;
  possible: string;
  sinceEvent: (eventLabel: string) => string;
}

export interface TokenForecastBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  periods?: readonly ForecastPeriodOption[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  onEventSelect?: (event: ForecastEvent) => void;
  unit?: string;
  formatValue?: (value: number) => string;
  labels?: Partial<TokenForecastLabels>;
  surface?: TokenForecastSurface;
}

export type TokenForecastProps<TSource = TokenForecastData> = TokenForecastBaseProps &
  DataSourceProps<TokenForecastData, TSource>;
