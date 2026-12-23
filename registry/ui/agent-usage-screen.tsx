// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Coins,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const agentUsageRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentUsageForecastBannerVariants = cva(
  "box-border flex flex-col justify-between gap-2.5 rounded-xl border-0 px-3.5 py-2.5 @[720px]:flex-row @[720px]:items-center",
  {
    variants: {
      health: {
        healthy: "bg-success/8 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        tight: "bg-warning/10 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        over: "bg-destructive/8 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { health: "healthy" },
  },
);

export const agentUsageForecastBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-semibold leading-none",
  {
    variants: {
      health: {
        healthy: "bg-success/14 text-success",
        tight: "bg-warning/18 text-warning",
        over: "bg-destructive/14 text-destructive",
      },
    },
    defaultVariants: { health: "healthy" },
  },
);

export const agentUsageTabBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentUsageToneDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      info: "bg-info",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const agentUsageBarFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const agentUsageRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0",
  {
    variants: {
      selected: {
        true: "bg-secondary/60",
        false: "bg-transparent hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentUsageDayPillVariants = cva(
  "box-border cursor-pointer appearance-none rounded-[5px] border-0 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentUsageHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentUsageScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-5 @[640px]:py-4";

export const agentUsageCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentUsagePrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentUsageSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentUsageInputClass =
  "box-border h-8 w-full rounded-lg border-0 bg-card px-2.5 font-mono text-xs text-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentUsageDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/30 p-4";

export const agentUsageDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-lg ring-1 ring-border/60";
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
const AGENT_USAGE_CHART_W = 640;
const AGENT_USAGE_CHART_H = 236;
const AGENT_USAGE_PAD_L = 62;
const AGENT_USAGE_PAD_R = 24;
const AGENT_USAGE_PAD_T = 22;
const AGENT_USAGE_PAD_B = 32;

interface AgentUsageChartPointGeo {
  id: string;
  dateLabel: string;
  x: number;
  y: number;
  dailySpend: number;
  cumulativeSpend: number;
  isProjected: boolean;
}

interface AgentUsageChartGeometry {
  points: readonly AgentUsageChartPointGeo[];
  actualLinePath: string;
  actualAreaPath: string;
  projectedLinePath: string;
  budgetY: number;
  baseY: number;
  ticks: readonly { value: number; y: number }[];
}

const resolveUsageInitialFocus = (series: readonly AgentUsageDailyPoint[]): string => {
  const actuals = series.filter((item) => !item.isProjected);
  return actuals[actuals.length - 1]?.id ?? series[series.length - 1]?.id ?? "";
};

const buildUsagePath = (pts: readonly { x: number; y: number }[]): string =>
  pts.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");

const computeAgentUsageChart = (
  series: readonly AgentUsageDailyPoint[],
  budgetLimit: number,
): AgentUsageChartGeometry => {
  const values = series.map((item) => item.cumulativeSpend);
  const maxVal = Math.max(budgetLimit, ...(values.length > 0 ? values : [100]));
  const high = Math.max(100, Math.ceil(maxVal * 1.15));
  const innerW = AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_L - AGENT_USAGE_PAD_R;
  const innerH = AGENT_USAGE_CHART_H - AGENT_USAGE_PAD_T - AGENT_USAGE_PAD_B;
  const baseY = AGENT_USAGE_PAD_T + innerH;
  const toY = (val: number) => baseY - (val / high) * innerH;
  const toX = (idx: number) =>
    series.length <= 1
      ? AGENT_USAGE_PAD_L + innerW / 2
      : AGENT_USAGE_PAD_L + (idx / (series.length - 1)) * innerW;

  const points: AgentUsageChartPointGeo[] = series.map((item, idx) => ({
    id: item.id,
    dateLabel: item.dateLabel,
    x: toX(idx),
    y: toY(item.cumulativeSpend),
    dailySpend: item.dailySpend,
    cumulativeSpend: item.cumulativeSpend,
    isProjected: Boolean(item.isProjected),
  }));

  const actualPts = points.filter((pt) => !pt.isProjected);
  const projectedPts = points.filter((pt) => pt.isProjected);
  const actualLinePath = buildUsagePath(actualPts);
  const lastActual = actualPts[actualPts.length - 1];
  const firstActual = actualPts[0];
  const actualAreaPath =
    actualPts.length >= 2 && firstActual && lastActual
      ? `${actualLinePath} L${lastActual.x.toFixed(1)},${baseY.toFixed(1)} L${firstActual.x.toFixed(1)},${baseY.toFixed(1)} Z`
      : "";
  const projectedChain = lastActual ? [lastActual, ...projectedPts] : projectedPts;
  const projectedLinePath = projectedPts.length > 0 ? buildUsagePath(projectedChain) : "";
  const ticks = [0, 0.5, 1].map((ratio) => {
    const value = high * ratio;
    return { value, y: toY(value) };
  });

  return {
    points,
    actualLinePath,
    actualAreaPath,
    projectedLinePath,
    budgetY: toY(budgetLimit),
    baseY,
    ticks,
  };
};
const USAGE_TONE_CYCLE: readonly AgentUsageTone[] = [
  "primary",
  "success",
  "warning",
  "info",
  "destructive",
];

const DEFAULT_AGENT_USAGE_LABELS: AgentUsageScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体费用与预算监测",
  defaultSubtitle: "实时预测本月费用落点与预算余量，追踪按日累计消耗走势及项目/模型成本分摊。",
  kpiSectionLabel: "月度预算核心指标",
  currentSpendLabel: "本月累计消费",
  projectedSpendLabel: "本月预计落点",
  monthlyBudgetLabel: "月度预算上限",
  cycleProgressLabel: "账期消耗进度",
  cycleDaysValue: (elapsed, total) => `${elapsed} / ${total} 天`,
  dailyRateCaption: (rate) => `日均消耗 ${rate}`,
  forecastHealthHealthy: "预算充裕",
  forecastHealthTight: "接近警戒线",
  forecastHealthOver: "超支预警",
  forecastOverSentence: (dailyRate, projected, limit, overAmount, overPercent) =>
    `按当前日均 ${dailyRate} 消耗速度，本月预计落点 ${projected}，将超出月度预算上限 ${limit} 约 ${overAmount}（超支 ${overPercent}%），建议调整上限或优化高耗模型路由。`,
  forecastTightSentence: (dailyRate, projected, remaining, usedPercent) =>
    `按当前日均 ${dailyRate} 消耗速度，本月预计落点 ${projected}，预计预算余量 ${remaining}（使用率 ${usedPercent}%），已接近月度预算警戒线。`,
  forecastHealthySentence: (dailyRate, projected, remaining, usedPercent) =>
    `按当前日均 ${dailyRate} 消耗速度，本月预计落点 ${projected}，预计预算余量 ${remaining}（使用率 ${usedPercent}%），整体消耗节奏保持在安全区间内。`,
  adjustBudgetAction: "调整预算上限",
  chartHeading: "按日累计消费与月度预算基准线",
  chartSubtitle: "实线与填充区域为截至当日实测累计消费，虚线为月末预计趋势与月度预算基线",
  chartAriaLabel: "按日累计消费对比月度预算基准线面积折线图",
  chartLegendActual: "实测累计消费",
  chartLegendProjected: "预计月末趋势",
  chartLegendBudget: "月度预算基线",
  chartBaselineTag: (limit) => `预算基线 ${limit}`,
  chartFocusedDayLabel: (date, daily, cumulative) => `${date} · 当日 ${daily} · 累计 ${cumulative}`,
  chartProjectedTag: "预测",
  breakdownHeading: "费用分摊明细",
  breakdownLegend: "切换费用分摊统计维度",
  tabByProject: "按项目（By Project）",
  tabByModel: "按模型（By Model）",
  breakdownCountSummary: (count) => `共 ${count} 项`,
  breakdownEmptyHint: "当前维度下暂无费用分摊记录。",
  colNameProject: "项目名称",
  colNameModel: "模型代号",
  colShare: "费用占比",
  colRuns: "运行次数",
  colSpend: "消费金额",
  runsUnitLabel: (count) => `${count} 次`,
  selectAllocationAriaLabel: (name) => `选中分摊条目「${name}」`,
  budgetDialogTitle: "调整月度预算上限",
  budgetDialogSubtitle: "更新后立即重新评估月末落点预警与图表预算基准线。",
  budgetInputLabel: "新月度预算上限",
  budgetPresetsLabel: "快捷档位",
  budgetCancel: "取消",
  budgetSave: "确认更新",
};

const isAgentUsageDataEmpty = (data?: AgentUsageScreenData): boolean => {
  if (!data) return true;
  return (
    data.dailySeries.length === 0 &&
    data.byProject.length === 0 &&
    data.byModel.length === 0 &&
    data.budget.currentSpend === 0
  );
};

const resolveAgentUsageTone = (tone: AgentUsageTone | undefined, index: number): AgentUsageTone =>
  tone ?? USAGE_TONE_CYCLE[index % USAGE_TONE_CYCLE.length] ?? "primary";

const formatAgentUsageCurrency = (
  amount: number,
  symbol: string,
  formatter?: (val: number) => string,
): string => {
  if (formatter) return formatter(amount);
  const abs = Math.abs(amount);
  const fixed = abs >= 1000 ? Math.round(amount).toLocaleString() : amount.toFixed(2);
  return `${symbol}${fixed}`;
};

const formatAgentUsageCount = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

interface AgentUsageForecastSummary {
  health: AgentUsageForecastHealth;
  badgeText: string;
  sentence: string;
  dailyRate: number;
  remaining: number;
  usedPercent: number;
}

const buildUsageOverForecast = (
  dailyRate: number,
  projectedSpend: number,
  safeLimit: number,
  symbol: string,
  labels: AgentUsageScreenLabels,
  formatValue?: (val: number) => string,
): AgentUsageForecastSummary => {
  const diff = safeLimit - projectedSpend;
  const overAmount = Math.abs(diff);
  const overPercent = ((overAmount / safeLimit) * 100).toFixed(1);
  return {
    health: "over",
    badgeText: labels.forecastHealthOver,
    sentence: labels.forecastOverSentence(
      formatAgentUsageCurrency(dailyRate, symbol, formatValue),
      formatAgentUsageCurrency(projectedSpend, symbol, formatValue),
      formatAgentUsageCurrency(safeLimit, symbol, formatValue),
      formatAgentUsageCurrency(overAmount, symbol, formatValue),
      overPercent,
    ),
    dailyRate,
    remaining: diff,
    usedPercent: (projectedSpend / safeLimit) * 100,
  };
};

const buildUsageWithinForecast = (
  dailyRate: number,
  projectedSpend: number,
  safeLimit: number,
  symbol: string,
  labels: AgentUsageScreenLabels,
  formatValue?: (val: number) => string,
): AgentUsageForecastSummary => {
  const diff = safeLimit - projectedSpend;
  const usedPercent = (projectedSpend / safeLimit) * 100;
  const isTight = usedPercent >= 85;
  const rateText = formatAgentUsageCurrency(dailyRate, symbol, formatValue);
  const projectedText = formatAgentUsageCurrency(projectedSpend, symbol, formatValue);
  const remainingText = formatAgentUsageCurrency(diff, symbol, formatValue);
  const sentence = isTight
    ? labels.forecastTightSentence(rateText, projectedText, remainingText, usedPercent.toFixed(1))
    : labels.forecastHealthySentence(
        rateText,
        projectedText,
        remainingText,
        usedPercent.toFixed(1),
      );
  return {
    health: isTight ? "tight" : "healthy",
    badgeText: isTight ? labels.forecastHealthTight : labels.forecastHealthHealthy,
    sentence,
    dailyRate,
    remaining: diff,
    usedPercent,
  };
};

const computeAgentUsageForecast = (
  budget: AgentUsageBudgetOverview,
  effectiveLimit: number,
  symbol: string,
  labels: AgentUsageScreenLabels,
  formatValue?: (val: number) => string,
): AgentUsageForecastSummary => {
  const safeLimit = Math.max(1, effectiveLimit);
  const dailyRate = budget.dailyRunRate ?? budget.currentSpend / Math.max(1, budget.elapsedDays);
  const builder =
    safeLimit - budget.projectedSpend < 0 ? buildUsageOverForecast : buildUsageWithinForecast;
  return builder(dailyRate, budget.projectedSpend, safeLimit, symbol, labels, formatValue);
};

const sortAgentUsageAllocations = (
  items: readonly AgentUsageAllocationItem[],
): readonly AgentUsageAllocationItem[] => {
  const sorted = [...items];
  sorted.sort((a, b) => b.spend - a.spend);
  return sorted;
};

const buildBudgetPresets = (currentLimit: number): readonly number[] => {
  const base = Math.max(100, Math.round(currentLimit / 100) * 100);
  const raw = [Math.round(base * 0.8), base, Math.round(base * 1.25), Math.round(base * 1.5)];
  return raw.filter((val, idx) => val > 0 && raw.indexOf(val) === idx);
};

const useAgentUsageControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentUsageProps = (
  props: AgentUsageScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    breakdownTab: _bt,
    defaultBreakdownTab: _dbt,
    budgetLimit: _bl,
    selectedItemId: _sid,
    defaultSelectedItemId: _dsid,
    onBreakdownTabChange: _obtc,
    onUpdateBudget: _oub,
    onSelectAllocation: _osa,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const ForecastStatusIcon = ({ health }: { health: AgentUsageForecastHealth }) => {
  if (health === "healthy") {
    return <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />;
  }
  if (health === "tight") {
    return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />;
};

const AgentUsageKpiTile = ({
  label,
  valueText,
  subText,
}: {
  label: string;
  valueText: string;
  subText?: string;
}) => (
  <article
    data-slot="agent-usage-kpi"
    className="box-border flex min-w-0 flex-col gap-1.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <span className="truncate text-[11px] font-medium text-muted-foreground">{label}</span>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {valueText}
      </span>
      {subText && (
        <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
          {subText}
        </span>
      )}
    </div>
  </article>
);

const AgentUsageForecastBanner = ({
  forecast,
  currencySymbol,
  labels,
  formatValue,
}: {
  forecast: AgentUsageForecastSummary;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div
    data-slot="agent-usage-forecast-banner"
    data-health={forecast.health}
    className={agentUsageForecastBannerVariants({ health: forecast.health })}
  >
    <div className="flex min-w-0 items-start gap-2.5">
      <ForecastStatusIcon health={forecast.health} />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={agentUsageForecastBadgeVariants({ health: forecast.health })}>
            {forecast.badgeText}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
            <TrendingUp className="size-3 shrink-0" aria-hidden="true" />
            {labels.dailyRateCaption(
              formatAgentUsageCurrency(forecast.dailyRate, currencySymbol, formatValue),
            )}
          </span>
        </div>
        <p className="m-0 text-xs leading-relaxed text-foreground">{forecast.sentence}</p>
      </div>
    </div>
  </div>
);

interface AgentUsageOverviewStripProps {
  currencySymbol: string;
  budget: AgentUsageBudgetOverview;
  effectiveLimit: number;
  forecast: AgentUsageForecastSummary;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentUsageOverviewStrip = ({
  currencySymbol,
  budget,
  effectiveLimit,
  forecast,
  labels,
  formatValue,
}: AgentUsageOverviewStripProps) => {
  const spentRatio = effectiveLimit > 0 ? (budget.currentSpend / effectiveLimit) * 100 : 0;
  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label={labels.kpiSectionLabel}
        className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[720px]:grid-cols-4"
      >
        <AgentUsageKpiTile
          label={labels.currentSpendLabel}
          valueText={formatAgentUsageCurrency(budget.currentSpend, currencySymbol, formatValue)}
          subText={`${spentRatio.toFixed(1)}%`}
        />
        <AgentUsageKpiTile
          label={labels.projectedSpendLabel}
          valueText={formatAgentUsageCurrency(budget.projectedSpend, currencySymbol, formatValue)}
          subText={`${forecast.usedPercent.toFixed(1)}%`}
        />
        <AgentUsageKpiTile
          label={labels.monthlyBudgetLabel}
          valueText={formatAgentUsageCurrency(effectiveLimit, currencySymbol, formatValue)}
        />
        <AgentUsageKpiTile
          label={labels.cycleProgressLabel}
          valueText={labels.cycleDaysValue(
            formatAgentUsageCount(budget.elapsedDays, formatValue),
            formatAgentUsageCount(budget.totalDays, formatValue),
          )}
        />
      </section>
      <AgentUsageForecastBanner
        forecast={forecast}
        currencySymbol={currencySymbol}
        labels={labels}
        formatValue={formatValue}
      />
    </div>
  );
};

interface AgentUsageForecastHeaderProps {
  title?: string;
  subtitle?: string;
  billingCycleLabel?: string;
  labels: AgentUsageScreenLabels;
  onOpenBudgetDialog: () => void;
}

const AgentUsageForecastHeader = (props: AgentUsageForecastHeaderProps) => (
  <header data-slot="agent-usage-header" className={agentUsageHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5">
      <h2 className="m-0 truncate text-sm font-semibold text-foreground">
        {props.title ?? props.labels.defaultTitle}
      </h2>
      {props.billingCycleLabel && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          <CalendarClock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{props.billingCycleLabel}</span>
        </span>
      )}
      <p className="m-0 truncate text-xs text-muted-foreground">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <button type="button" onClick={props.onOpenBudgetDialog} className={agentUsagePrimaryBtnClass}>
      <SlidersHorizontal className="size-3.5" aria-hidden="true" />
      <span>{props.labels.adjustBudgetAction}</span>
    </button>
  </header>
);
interface UsageSvgSharedProps {
  geo: AgentUsageChartGeometry;
  currencySymbol: string;
  formatValue?: (val: number) => string;
}

const AgentUsageSvgGrid = ({ geo, currencySymbol, formatValue }: UsageSvgSharedProps) => (
  <>
    {geo.ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={AGENT_USAGE_PAD_L}
          x2={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.55}
          strokeWidth={1}
        />
        <text
          x={AGENT_USAGE_PAD_L - 8}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
          className="font-mono tabular-nums"
        >
          {formatAgentUsageCurrency(tick.value, currencySymbol, formatValue)}
        </text>
      </g>
    ))}
    {geo.points.map((pt) => (
      <text
        key={pt.id}
        x={pt.x}
        y={AGENT_USAGE_CHART_H - 8}
        textAnchor="middle"
        fill="var(--ui-muted-foreground)"
        fontSize={10}
        className="font-mono tabular-nums"
      >
        {pt.dateLabel}
      </text>
    ))}
  </>
);

const AgentUsageSvgBaseline = ({
  budgetY,
  baselineTag,
  overBudget,
}: {
  budgetY: number;
  baselineTag: string;
  overBudget: boolean;
}) => {
  const stroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <g data-slot="agent-usage-budget-baseline">
      <line
        x1={AGENT_USAGE_PAD_L}
        x2={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
        y1={budgetY}
        y2={budgetY}
        stroke={stroke}
        strokeWidth={1.75}
        strokeDasharray="6 4"
      />
      <text
        x={AGENT_USAGE_CHART_W - AGENT_USAGE_PAD_R}
        y={Math.max(12, budgetY - 6)}
        textAnchor="end"
        fill={stroke}
        fontSize={10}
        fontWeight={600}
        className="font-mono tabular-nums"
      >
        {baselineTag}
      </text>
    </g>
  );
};

interface AgentUsageSvgSeriesProps {
  geo: AgentUsageChartGeometry;
  focusedPointId?: string;
  overBudget: boolean;
}

const AgentUsageSvgDots = ({ geo, focusedPointId, overBudget }: AgentUsageSvgSeriesProps) => {
  const projectedStroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <>
      {geo.points.map((pt) => {
        const focused = pt.id === focusedPointId;
        const stroke = pt.isProjected ? projectedStroke : "var(--ui-primary)";
        return (
          <circle
            key={pt.id}
            cx={pt.x}
            cy={pt.y}
            r={focused ? 4.5 : 3}
            fill={focused ? stroke : "var(--ui-card)"}
            stroke={stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </>
  );
};

const AgentUsageSvgSeries = ({ geo, focusedPointId, overBudget }: AgentUsageSvgSeriesProps) => {
  const projectedStroke = overBudget ? "var(--ui-destructive)" : "var(--ui-warning)";
  return (
    <g data-slot="agent-usage-cumulative-series">
      {geo.actualAreaPath && (
        <path d={geo.actualAreaPath} fill="var(--ui-primary)" fillOpacity={0.14} />
      )}
      {geo.actualLinePath && (
        <path
          d={geo.actualLinePath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {geo.projectedLinePath && (
        <path
          d={geo.projectedLinePath}
          fill="none"
          stroke={projectedStroke}
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <AgentUsageSvgDots geo={geo} focusedPointId={focusedPointId} overBudget={overBudget} />
    </g>
  );
};

interface AgentUsageSvgFigureProps extends UsageSvgSharedProps {
  ariaLabel: string;
  baselineTag: string;
  focusedPointId?: string;
  overBudget: boolean;
}

const AgentUsageSvgFigure = (props: AgentUsageSvgFigureProps) => (
  <figure aria-label={props.ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${AGENT_USAGE_CHART_W} ${AGENT_USAGE_CHART_H}`}
      className="h-60 w-full overflow-visible"
    >
      <AgentUsageSvgGrid
        geo={props.geo}
        currencySymbol={props.currencySymbol}
        formatValue={props.formatValue}
      />
      <AgentUsageSvgBaseline
        budgetY={props.geo.budgetY}
        baselineTag={props.baselineTag}
        overBudget={props.overBudget}
      />
      <AgentUsageSvgSeries
        geo={props.geo}
        focusedPointId={props.focusedPointId}
        overBudget={props.overBudget}
      />
    </svg>
  </figure>
);
const AgentUsageChartLegend = ({
  labels,
  overBudget,
}: {
  labels: AgentUsageScreenLabels;
  overBudget: boolean;
}) => {
  const dashBorder = overBudget ? "border-destructive" : "border-warning";
  return (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="inline-block h-2 w-4 rounded-full bg-primary" />
        <span>{labels.chartLegendActual}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={`inline-block h-0.5 w-4 border-t-2 border-dashed ${dashBorder}`}
        />
        <span>{labels.chartLegendProjected}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={`inline-block h-0.5 w-4 border-t-2 border-dashed ${dashBorder}`}
        />
        <span>{labels.chartLegendBudget}</span>
      </span>
    </div>
  );
};

interface AgentUsageChartHeadProps {
  activePoint: AgentUsageDailyPoint | null;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentUsageChartHead = (props: AgentUsageChartHeadProps) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.chartHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.chartSubtitle}</p>
    </div>
    {props.activePoint && (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-[5px] bg-secondary/75 px-2.5 py-1 font-mono text-[11px] text-foreground tabular-nums">
        <span>
          {props.labels.chartFocusedDayLabel(
            props.activePoint.dateLabel,
            formatAgentUsageCurrency(
              props.activePoint.dailySpend,
              props.currencySymbol,
              props.formatValue,
            ),
            formatAgentUsageCurrency(
              props.activePoint.cumulativeSpend,
              props.currencySymbol,
              props.formatValue,
            ),
          )}
        </span>
        {props.activePoint.isProjected && (
          <span className="rounded-[5px] bg-warning/16 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
            {props.labels.chartProjectedTag}
          </span>
        )}
      </div>
    )}
  </div>
);

interface AgentUsageChartSectionProps {
  dailySeries: readonly AgentUsageDailyPoint[];
  budgetLimit: number;
  currencySymbol: string;
  forecastHealth: AgentUsageForecastHealth;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentUsageChartSection = (props: AgentUsageChartSectionProps) => {
  const [focusedId, setFocusedId] = useState(() => resolveUsageInitialFocus(props.dailySeries));
  const geo = useMemo(
    () => computeAgentUsageChart(props.dailySeries, props.budgetLimit),
    [props.budgetLimit, props.dailySeries],
  );
  const activePoint =
    props.dailySeries.find((item) => item.id === focusedId) ??
    props.dailySeries[props.dailySeries.length - 1] ??
    null;
  const overBudget = props.forecastHealth === "over";
  const baselineTag = props.labels.chartBaselineTag(
    formatAgentUsageCurrency(props.budgetLimit, props.currencySymbol, props.formatValue),
  );

  return (
    <section data-slot="agent-usage-chart" className={agentUsageCardClass}>
      <AgentUsageChartHead
        activePoint={activePoint}
        currencySymbol={props.currencySymbol}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <AgentUsageChartLegend labels={props.labels} overBudget={overBudget} />
      <AgentUsageSvgFigure
        geo={geo}
        ariaLabel={props.labels.chartAriaLabel}
        baselineTag={baselineTag}
        currencySymbol={props.currencySymbol}
        focusedPointId={activePoint?.id}
        overBudget={overBudget}
        formatValue={props.formatValue}
      />
      <div className="flex flex-wrap gap-1.5">
        {props.dailySeries.map((pt) => (
          <button
            key={pt.id}
            type="button"
            aria-pressed={activePoint?.id === pt.id}
            onClick={() => setFocusedId(pt.id)}
            className={agentUsageDayPillVariants({ active: activePoint?.id === pt.id })}
          >
            {pt.dateLabel}
          </button>
        ))}
      </div>
    </section>
  );
};
const AgentUsageNameCell = ({
  item,
  tone,
  selected,
  ariaLabel,
  onSelect,
}: {
  item: AgentUsageAllocationItem;
  tone: AgentUsageTone;
  selected: boolean;
  ariaLabel: string;
  onSelect: (item: AgentUsageAllocationItem) => void;
}) => (
  <td className="px-3 py-2.5">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelect(item)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true" className={agentUsageToneDotVariants({ tone })} />
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span className="truncate font-mono text-xs font-semibold text-foreground">
          {item.name}
        </span>
        {item.meta && (
          <span className="truncate rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {item.meta}
          </span>
        )}
      </span>
    </button>
  </td>
);

const AgentUsageShareCell = ({
  sharePercent,
  tone,
}: {
  sharePercent: number;
  tone: AgentUsageTone;
}) => (
  <td className="px-3 py-2.5">
    <span className="block font-mono text-[11px] font-semibold text-foreground tabular-nums">
      {sharePercent.toFixed(1)}%
    </span>
    <span className="mt-1 block h-1.5 w-36 overflow-hidden rounded-full bg-secondary/80">
      <span
        className={`block ${agentUsageBarFillVariants({ tone })}`}
        style={{ width: `${sharePercent}%` }}
      />
    </span>
  </td>
);

const AgentUsageAllocationRow = ({
  item,
  index,
  selected,
  currencySymbol,
  labels,
  formatValue,
  onSelect,
}: {
  item: AgentUsageAllocationItem;
  index: number;
  selected: boolean;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (item: AgentUsageAllocationItem) => void;
}) => {
  const tone = resolveAgentUsageTone(item.tone, index);
  const clampedShare = Math.min(100, Math.max(0, item.sharePercent));

  return (
    <tr
      data-slot="agent-usage-allocation-row"
      data-selected={selected ? "true" : undefined}
      className={agentUsageRowVariants({ selected })}
    >
      <AgentUsageNameCell
        item={item}
        tone={tone}
        selected={selected}
        ariaLabel={labels.selectAllocationAriaLabel(item.name)}
        onSelect={onSelect}
      />
      <AgentUsageShareCell sharePercent={clampedShare} tone={tone} />
      <td className="px-3 py-2.5 text-right font-mono text-xs text-foreground tabular-nums">
        {labels.runsUnitLabel(formatAgentUsageCount(item.runs, formatValue))}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAgentUsageCurrency(item.spend, currencySymbol, formatValue)}
      </td>
    </tr>
  );
};

const AgentUsageBreakdownHeader = ({
  breakdownTab,
  count,
  labels,
  formatValue,
  onTabChange,
}: {
  breakdownTab: AgentUsageBreakdownTab;
  count: number;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentUsageBreakdownTab) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.breakdownHeading}</h2>
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {labels.breakdownCountSummary(formatAgentUsageCount(count, formatValue))}
      </span>
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{labels.breakdownLegend}</legend>
      <button
        type="button"
        aria-pressed={breakdownTab === "project"}
        onClick={() => onTabChange("project")}
        className={agentUsageTabBtnVariants({ active: breakdownTab === "project" })}
      >
        {labels.tabByProject}
      </button>
      <button
        type="button"
        aria-pressed={breakdownTab === "model"}
        onClick={() => onTabChange("model")}
        className={agentUsageTabBtnVariants({ active: breakdownTab === "model" })}
      >
        {labels.tabByModel}
      </button>
    </fieldset>
  </div>
);

interface AgentUsageBreakdownTableProps {
  nameColLabel: string;
  items: readonly AgentUsageAllocationItem[];
  selectedItemId: string;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onSelectAllocation: (item: AgentUsageAllocationItem) => void;
}

const AgentUsageBreakdownTable = (props: AgentUsageBreakdownTableProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full min-w-[540px] border-collapse text-left">
      <thead>
        <tr className="border-b border-border/50 bg-card text-[11px] font-medium text-muted-foreground">
          <th scope="col" className="px-3 py-2">
            {props.nameColLabel}
          </th>
          <th scope="col" className="px-3 py-2">
            {props.labels.colShare}
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            {props.labels.colRuns}
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            {props.labels.colSpend}
          </th>
        </tr>
      </thead>
      <tbody>
        {props.items.map((item, index) => (
          <AgentUsageAllocationRow
            key={item.id}
            item={item}
            index={index}
            selected={item.id === props.selectedItemId}
            currencySymbol={props.currencySymbol}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectAllocation}
          />
        ))}
      </tbody>
    </table>
  </div>
);

interface AgentUsageBreakdownSectionProps {
  breakdownTab: AgentUsageBreakdownTab;
  items: readonly AgentUsageAllocationItem[];
  selectedItemId: string;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentUsageBreakdownTab) => void;
  onSelectAllocation: (item: AgentUsageAllocationItem) => void;
}

const AgentUsageBreakdownSection = (props: AgentUsageBreakdownSectionProps) => (
  <section data-slot="agent-usage-breakdown" className={agentUsageCardClass}>
    <AgentUsageBreakdownHeader
      breakdownTab={props.breakdownTab}
      count={props.items.length}
      labels={props.labels}
      formatValue={props.formatValue}
      onTabChange={props.onTabChange}
    />
    {props.items.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/40 p-3.5 text-xs text-muted-foreground">
        {props.labels.breakdownEmptyHint}
      </p>
    ) : (
      <AgentUsageBreakdownTable
        nameColLabel={
          props.breakdownTab === "project" ? props.labels.colNameProject : props.labels.colNameModel
        }
        items={props.items}
        selectedItemId={props.selectedItemId}
        currencySymbol={props.currencySymbol}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectAllocation={props.onSelectAllocation}
      />
    )}
  </section>
);
const AgentUsageBudgetPresets = ({
  presets,
  currencySymbol,
  label,
  formatValue,
  onPick,
}: {
  presets: readonly number[];
  currencySymbol: string;
  label: string;
  formatValue?: (val: number) => string;
  onPick: (val: string) => void;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
    <div className="flex flex-wrap gap-1.5">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onPick(String(preset))}
          className={cn(agentUsageSecondaryBtnClass, "font-mono tabular-nums")}
        >
          {formatAgentUsageCurrency(preset, currencySymbol, formatValue)}
        </button>
      ))}
    </div>
  </div>
);

const AgentUsageBudgetInput = ({
  label,
  currencySymbol,
  value,
  onChange,
}: {
  label: string;
  currencySymbol: string;
  value: string;
  onChange: (val: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label} ({currencySymbol})
      </label>
      <input
        id={inputId}
        type="number"
        min={1}
        step={1}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentUsageInputClass}
      />
    </div>
  );
};

interface AgentUsageBudgetDialogProps {
  open: boolean;
  currentLimit: number;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onClose: () => void;
  onConfirm: (nextLimit: number) => void;
}

const AgentUsageBudgetDialogHead = ({
  titleId,
  labels,
}: {
  titleId: string;
  labels: AgentUsageScreenLabels;
}) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/75 text-foreground">
      <Coins className="size-4" aria-hidden="true" />
    </span>
    <div className="flex flex-col gap-0.5">
      <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
        {labels.budgetDialogTitle}
      </h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.budgetDialogSubtitle}</p>
    </div>
  </div>
);

const AgentUsageBudgetDialog = (props: AgentUsageBudgetDialogProps) => {
  const titleId = useId();
  const [draftValue, setDraftValue] = useState(() => String(props.currentLimit));
  if (!props.open) return null;

  const parsed = Number(draftValue);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    props.onConfirm(parsed);
    props.onClose();
  };

  return (
    <div className={agentUsageDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentUsageDialogClass}>
        <AgentUsageBudgetDialogHead titleId={titleId} labels={props.labels} />
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <AgentUsageBudgetInput
            label={props.labels.budgetInputLabel}
            currencySymbol={props.currencySymbol}
            value={draftValue}
            onChange={setDraftValue}
          />
          <AgentUsageBudgetPresets
            presets={buildBudgetPresets(props.currentLimit)}
            currencySymbol={props.currencySymbol}
            label={props.labels.budgetPresetsLabel}
            formatValue={props.formatValue}
            onPick={setDraftValue}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={props.onClose} className={agentUsageSecondaryBtnClass}>
              {props.labels.budgetCancel}
            </button>
            <button type="submit" disabled={!valid} className={agentUsagePrimaryBtnClass}>
              {props.labels.budgetSave}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};
const EMPTY_AGENT_USAGE_DATA: AgentUsageScreenData = {
  budget: {
    monthlyLimit: 1000,
    currentSpend: 0,
    projectedSpend: 0,
    elapsedDays: 0,
    totalDays: 30,
  },
  dailySeries: [],
  byProject: [],
  byModel: [],
};

const useAgentUsageControls = <TSource,>(
  props: AgentUsageScreenProps<TSource>,
  defaultLimit: number,
) => {
  const [breakdownTab, setBreakdownTab] = useAgentUsageControlledState<AgentUsageBreakdownTab>(
    props.breakdownTab,
    props.defaultBreakdownTab ?? "project",
    props.onBreakdownTabChange,
  );
  const [selectedItemId, setSelectedItemId] = useAgentUsageControlledState<string>(
    props.selectedItemId,
    props.defaultSelectedItemId ?? "",
  );
  const [localBudgetLimit, setLocalBudgetLimit] = useState<number | undefined>(undefined);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);

  const handleUpdateBudget = useCallback(
    (nextLimit: number) => {
      if (props.budgetLimit === undefined) setLocalBudgetLimit(nextLimit);
      props.onUpdateBudget?.(nextLimit);
    },
    [props],
  );
  const handleSelectAllocation = useCallback(
    (item: AgentUsageAllocationItem) => {
      setSelectedItemId(item.id);
      props.onSelectAllocation?.(item, breakdownTab);
    },
    [breakdownTab, props, setSelectedItemId],
  );

  return {
    breakdownTab,
    setBreakdownTab,
    selectedItemId,
    effectiveLimit: props.budgetLimit ?? localBudgetLimit ?? defaultLimit,
    budgetDialogOpen,
    setBudgetDialogOpen,
    handleUpdateBudget,
    handleSelectAllocation,
  };
};

const useAgentUsageState = <TSource,>(props: AgentUsageScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentUsageScreenData, TSource>(props);
  const model = useMemo<AgentUsageScreenData>(() => adapted ?? EMPTY_AGENT_USAGE_DATA, [adapted]);
  const labels = useMemo<AgentUsageScreenLabels>(
    () => ({ ...DEFAULT_AGENT_USAGE_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentUsageControls(props, model.budget.monthlyLimit);
  const currencySymbol = model.currencySymbol ?? "$";

  const forecast = useMemo(
    () =>
      computeAgentUsageForecast(
        model.budget,
        controls.effectiveLimit,
        currencySymbol,
        labels,
        props.formatValue,
      ),
    [controls.effectiveLimit, currencySymbol, labels, model.budget, props.formatValue],
  );
  const activeAllocations = useMemo(
    () =>
      sortAgentUsageAllocations(
        controls.breakdownTab === "project" ? model.byProject : model.byModel,
      ),
    [controls.breakdownTab, model.byModel, model.byProject],
  );

  return {
    model,
    labels,
    currencySymbol,
    forecast,
    activeAllocations,
    ...controls,
    resolvedStatus: resolveDataStatus(props.status, isAgentUsageDataEmpty(adapted)),
  };
};

const AgentUsageScrollContent = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentUsageState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentUsageScrollClass}
  >
    <AgentUsageOverviewStrip
      currencySymbol={state.currencySymbol}
      budget={state.model.budget}
      effectiveLimit={state.effectiveLimit}
      forecast={state.forecast}
      labels={state.labels}
      formatValue={formatValue}
    />
    {state.model.dailySeries.length > 0 && (
      <AgentUsageChartSection
        dailySeries={state.model.dailySeries}
        budgetLimit={state.effectiveLimit}
        currencySymbol={state.currencySymbol}
        forecastHealth={state.forecast.health}
        labels={state.labels}
        formatValue={formatValue}
      />
    )}
    <AgentUsageBreakdownSection
      breakdownTab={state.breakdownTab}
      items={state.activeAllocations}
      selectedItemId={state.selectedItemId}
      currencySymbol={state.currencySymbol}
      labels={state.labels}
      formatValue={formatValue}
      onTabChange={state.setBreakdownTab}
      onSelectAllocation={state.handleSelectAllocation}
    />
  </div>
);

const AgentUsageBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentUsageState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentUsageForecastHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      billingCycleLabel={state.model.billingCycleLabel}
      labels={state.labels}
      onOpenBudgetDialog={() => state.setBudgetDialogOpen(true)}
    />
    <AgentUsageScrollContent state={state} formatValue={formatValue} />
    <AgentUsageBudgetDialog
      key={state.effectiveLimit}
      open={state.budgetDialogOpen}
      currentLimit={state.effectiveLimit}
      currencySymbol={state.currencySymbol}
      labels={state.labels}
      formatValue={formatValue}
      onClose={() => state.setBudgetDialogOpen(false)}
      onConfirm={state.handleUpdateBudget}
    />
  </div>
);

export const AgentUsageScreen = <TSource = AgentUsageScreenData,>(
  props: AgentUsageScreenProps<TSource>,
) => {
  const state = useAgentUsageState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentUsageProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-usage-screen"
      className={cn(agentUsageRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentUsageBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
