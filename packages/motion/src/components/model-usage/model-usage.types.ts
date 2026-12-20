import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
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
  /** 厂商主题色（推荐使用 --ui-* CSS 变量）；省略时依次取 palette */
  color?: string;
  logo?: ReactNode;
  models: UsageModel[];
}

export interface UsageTaskKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelUsageData {
  companies: UsageCompany[];
  /** 上一周期对比基准值 */
  previous?: UsageValues;
  /** 周期对比说明，例如「较上周」 */
  since?: string;
}

/** 组件内部生成的全部文案 */
export interface ModelUsageLabels extends DataStateLabels {
  defaultTitle: string;
  metricGroup: string;
  metricTokens: string;
  metricCost: string;
  metricRequests: string;
  total: string;
  taskDistribution: string;
}

export interface ModelUsageBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  metrics?: UsageMetric[];
  defaultMetric?: UsageMetric;
  metric?: UsageMetric;
  onMetricChange?: (metric: UsageMetric) => void;
  title?: ReactNode;
  kinds?: Record<string, UsageTaskKindConfig>;
  palette?: readonly string[];
  formatValue?: (value: number, metric: UsageMetric) => string;
  labels?: Partial<ModelUsageLabels>;
  surface?: ModelUsageSurface;
  /** 点击厂商柱时触发；未提供时仅悬停/聚焦展示明细 */
  onCompanySelect?: (company: UsageCompany) => void;
}

export type ModelUsageProps<TSource = ModelUsageData> = ModelUsageBaseProps &
  DataSourceProps<ModelUsageData, TSource>;
