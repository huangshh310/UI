import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AnalyticsBreakdownTone = "primary" | "success" | "warning" | "muted";
export type AnalyticsProductSortKey = "revenue" | "units" | "conversionRate" | "growthPercent";
export type AnalyticsSortDirection = "asc" | "desc";

export interface AnalyticsPeriodOption {
  id: string;
  label: string;
}

export interface AnalyticsKpiItem {
  id: string;
  label: string;
  value: number;
  formattedValue?: string;
  deltaPercent: number;
  comparisonLabel?: string;
  kind?: "currency" | "number" | "percent";
}

export interface AnalyticsChannelItem {
  id: string;
  name: string;
  revenue: number;
  sharePercent: number;
  deltaPercent: number;
  orders?: number;
}

export interface AnalyticsBreakdownSegment {
  id: string;
  label: string;
  value: number;
  sharePercent: number;
  deltaPercent?: number;
  tone?: AnalyticsBreakdownTone;
}

export interface AnalyticsProductItem {
  id: string;
  name: string;
  category: string;
  channelId?: string;
  revenue: number;
  units: number;
  conversionRate: number;
  growthPercent: number;
}

export interface AnalyticsWeeklyPoint {
  id: string;
  week: string;
  revenue: number;
  previousRevenue?: number;
}

export interface AnalyticsExportPayload {
  period: string;
  channelId: string | null;
}

export interface AnalyticsScreenData {
  title?: string;
  subtitle?: string;
  periods?: readonly AnalyticsPeriodOption[];
  defaultPeriod?: string;
  kpis: readonly AnalyticsKpiItem[];
  channels: readonly AnalyticsChannelItem[];
  breakdown: readonly AnalyticsBreakdownSegment[];
  products: readonly AnalyticsProductItem[];
  weeklyTrend: readonly AnalyticsWeeklyPoint[];
}

export interface AnalyticsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  periodFilterLabel: string;
  exportReportAction: string;
  kpiSectionLabel: string;
  channelsHeading: string;
  channelsSubtitle: string;
  allChannelsAction: string;
  ordersSuffix: string;
  channelBarAriaLabel: (name: string, value: string, share: string) => string;
  breakdownHeading: string;
  breakdownSubtitle: string;
  breakdownBarAriaLabel: string;
  productsHeading: string;
  productsFilteredBadge: (channelName: string) => string;
  productsCountSummary: (count: string) => string;
  productsEmptyFilterHint: string;
  productColName: string;
  productColRevenue: string;
  productColUnits: string;
  productColConversion: string;
  productColGrowth: string;
  selectProductAriaLabel: (name: string) => string;
  trendHeading: string;
  trendSubtitle: string;
  trendChartAriaLabel: string;
  currentSeriesLabel: string;
  previousSeriesLabel: string;
  focusedWeekPrefix: string;
}

export interface AnalyticsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  period?: string;
  defaultPeriod?: string;
  selectedChannelId?: string | null;
  defaultSelectedChannelId?: string | null;
  selectedProductId?: string;
  defaultSelectedProductId?: string;
  sortKey?: AnalyticsProductSortKey;
  defaultSortKey?: AnalyticsProductSortKey;
  sortDirection?: AnalyticsSortDirection;
  defaultSortDirection?: AnalyticsSortDirection;
  onPeriodChange?: (periodId: string) => void;
  onExportReport?: (payload: AnalyticsExportPayload) => void;
  onSelectChannel?: (channel: AnalyticsChannelItem | null) => void;
  onSelectProduct?: (product: AnalyticsProductItem) => void;
  onSortChange?: (key: AnalyticsProductSortKey, direction: AnalyticsSortDirection) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AnalyticsScreenLabels>;
}

export type AnalyticsScreenProps<TSource = AnalyticsScreenData> = AnalyticsScreenBaseProps &
  DataSourceProps<AnalyticsScreenData, TSource>;
