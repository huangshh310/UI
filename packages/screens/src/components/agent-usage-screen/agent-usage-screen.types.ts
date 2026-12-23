import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentUsageBreakdownTab = "project" | "model";
export type AgentUsageTone = "primary" | "success" | "warning" | "destructive" | "info";
export type AgentUsageForecastHealth = "healthy" | "tight" | "over";

export interface AgentUsageBudgetOverview {
  monthlyLimit: number;
  currentSpend: number;
  projectedSpend: number;
  elapsedDays: number;
  totalDays: number;
  dailyRunRate?: number;
}

export interface AgentUsageDailyPoint {
  id: string;
  dateLabel: string;
  dailySpend: number;
  cumulativeSpend: number;
  isProjected?: boolean;
}

export interface AgentUsageAllocationItem {
  id: string;
  name: string;
  meta?: string;
  tone?: AgentUsageTone;
  runs: number;
  spend: number;
  sharePercent: number;
  deltaPercent?: number;
}

export interface AgentUsageScreenData {
  title?: string;
  subtitle?: string;
  billingCycleLabel?: string;
  currencySymbol?: string;
  budget: AgentUsageBudgetOverview;
  dailySeries: readonly AgentUsageDailyPoint[];
  byProject: readonly AgentUsageAllocationItem[];
  byModel: readonly AgentUsageAllocationItem[];
}

export interface AgentUsageScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  kpiSectionLabel: string;
  currentSpendLabel: string;
  projectedSpendLabel: string;
  monthlyBudgetLabel: string;
  cycleProgressLabel: string;
  cycleDaysValue: (elapsed: string, total: string) => string;
  dailyRateCaption: (rate: string) => string;
  forecastHealthHealthy: string;
  forecastHealthTight: string;
  forecastHealthOver: string;
  forecastOverSentence: (
    dailyRate: string,
    projected: string,
    limit: string,
    overAmount: string,
    overPercent: string,
  ) => string;
  forecastTightSentence: (
    dailyRate: string,
    projected: string,
    remaining: string,
    usedPercent: string,
  ) => string;
  forecastHealthySentence: (
    dailyRate: string,
    projected: string,
    remaining: string,
    usedPercent: string,
  ) => string;
  adjustBudgetAction: string;
  chartHeading: string;
  chartSubtitle: string;
  chartAriaLabel: string;
  chartLegendActual: string;
  chartLegendProjected: string;
  chartLegendBudget: string;
  chartBaselineTag: (limit: string) => string;
  chartFocusedDayLabel: (date: string, daily: string, cumulative: string) => string;
  chartProjectedTag: string;
  breakdownHeading: string;
  breakdownLegend: string;
  tabByProject: string;
  tabByModel: string;
  breakdownCountSummary: (count: string) => string;
  breakdownEmptyHint: string;
  colNameProject: string;
  colNameModel: string;
  colShare: string;
  colRuns: string;
  colSpend: string;
  runsUnitLabel: (count: string) => string;
  selectAllocationAriaLabel: (name: string) => string;
  budgetDialogTitle: string;
  budgetDialogSubtitle: string;
  budgetInputLabel: string;
  budgetPresetsLabel: string;
  budgetCancel: string;
  budgetSave: string;
}

export interface AgentUsageScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  breakdownTab?: AgentUsageBreakdownTab;
  defaultBreakdownTab?: AgentUsageBreakdownTab;
  budgetLimit?: number;
  selectedItemId?: string;
  defaultSelectedItemId?: string;
  onBreakdownTabChange?: (tab: AgentUsageBreakdownTab) => void;
  onUpdateBudget?: (nextLimit: number) => void;
  onSelectAllocation?: (item: AgentUsageAllocationItem, dimension: AgentUsageBreakdownTab) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentUsageScreenLabels>;
}

export type AgentUsageScreenProps<TSource = AgentUsageScreenData> = AgentUsageScreenBaseProps &
  DataSourceProps<AgentUsageScreenData, TSource>;
