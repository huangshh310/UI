import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentAnalyticsSeriesTone = "primary" | "success" | "warning" | "destructive" | "info";
export type AgentAnalyticsModelSortKey =
  "sharePercent" | "calls" | "tokens" | "costUsd" | "lastRunAt";
export type AgentAnalyticsSortDirection = "asc" | "desc";

export interface AgentAnalyticsPeriodOption {
  id: string;
  label: string;
}

export interface AgentAnalyticsSummary {
  totalRuns: number;
  runsDeltaPercent?: number;
  successRate: number;
  successRateDeltaPercent?: number;
  totalTokens: number;
  tokensDeltaPercent?: number;
  estimatedCostUsd: number;
  costDeltaPercent?: number;
}

export interface AgentAnalyticsTrendBucket {
  id: string;
  label: string;
  tokensByModel: Readonly<Record<string, number>>;
}

export interface AgentAnalyticsModelItem {
  id: string;
  name: string;
  tier?: string;
  tone?: AgentAnalyticsSeriesTone;
  calls: number;
  sharePercent: number;
  tokens: number;
  inputTokens?: number;
  outputTokens?: number;
  costUsd: number;
  successRate?: number;
  lastRunAt: string;
}

export interface AgentAnalyticsScreenData {
  title?: string;
  subtitle?: string;
  projectName?: string;
  periods?: readonly AgentAnalyticsPeriodOption[];
  defaultPeriod?: string;
  summary: AgentAnalyticsSummary;
  trend: readonly AgentAnalyticsTrendBucket[];
  models: readonly AgentAnalyticsModelItem[];
}

export interface AgentAnalyticsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  periodFilterLabel: string;
  kpiSectionLabel: string;
  totalRunsLabel: string;
  successRateLabel: string;
  totalTokensLabel: string;
  estimatedCostLabel: string;
  trendHeading: string;
  trendSubtitle: string;
  trendChartAriaLabel: string;
  allModelsAction: string;
  focusedBucketPrefix: string;
  legendAriaLabel: string;
  tableHeading: string;
  tableFilteredBadge: (modelName: string) => string;
  tableCountSummary: (count: string) => string;
  tableEmptyHint: string;
  colModel: string;
  colShare: string;
  colTokens: string;
  colCost: string;
  colLastRun: string;
  callsCountLabel: (count: string) => string;
  selectModelAriaLabel: (name: string) => string;
  toggleSeriesAriaLabel: (name: string) => string;
}

export interface AgentAnalyticsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  period?: string;
  defaultPeriod?: string;
  activeModelId?: string | null;
  defaultActiveModelId?: string | null;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  sortKey?: AgentAnalyticsModelSortKey;
  defaultSortKey?: AgentAnalyticsModelSortKey;
  sortDirection?: AgentAnalyticsSortDirection;
  defaultSortDirection?: AgentAnalyticsSortDirection;
  onPeriodChange?: (periodId: string) => void;
  onToggleModelFilter?: (model: AgentAnalyticsModelItem | null) => void;
  onSelectModel?: (model: AgentAnalyticsModelItem) => void;
  onSortChange?: (key: AgentAnalyticsModelSortKey, direction: AgentAnalyticsSortDirection) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentAnalyticsScreenLabels>;
}

export type AgentAnalyticsScreenProps<TSource = AgentAnalyticsScreenData> =
  AgentAnalyticsScreenBaseProps & DataSourceProps<AgentAnalyticsScreenData, TSource>;
