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

export interface TokenForecastProps extends Omit<ComponentProps<"article">, "title"> {
  title: string;
  points: ForecastPoint[];
  events?: ForecastEvent[];
  periods?: ForecastPeriodOption[];
  period?: string;
  onPeriodChange?: (id: string) => void;
  usedLabel?: string;
  forecastLabel?: string;
  likelyLabel?: string;
  possibleLabel?: string;
  unit?: string;
  format?: (n: number) => string;
  surface?: TokenForecastSurface;
}
