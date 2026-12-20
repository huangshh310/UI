import type { ComponentProps, ReactNode } from "react";

export type ModelUsageSurface = "clean" | "classic";

export type UsageMetric = "tokens" | "cost" | "requests";

export type UsageValues = Partial<Record<UsageMetric, number>>;

export interface UsageModel {
  id: string;
  name: string;
  usage: UsageValues;
  tasks?: Record<string, UsageValues>;
}

export interface UsageCompany {
  id: string;
  name: string;
  /** 厂商主题色（推荐使用 --ui-* CSS 变量） */
  color: string;
  logo?: ReactNode;
  models: UsageModel[];
}

export interface UsageTaskKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface ModelUsageProps extends Omit<ComponentProps<"article">, "title"> {
  companies: UsageCompany[];
  metrics?: UsageMetric[];
  defaultMetric?: UsageMetric;
  metric?: UsageMetric;
  onMetricChange?: (metric: UsageMetric) => void;
  title?: string;
  previous?: UsageValues;
  since?: string;
  kinds?: Record<string, UsageTaskKindConfig>;
  surface?: ModelUsageSurface;
  ariaLabel?: string;
}
