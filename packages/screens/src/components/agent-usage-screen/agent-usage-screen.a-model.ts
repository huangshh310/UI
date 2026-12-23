import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentUsageAllocationItem,
  AgentUsageBudgetOverview,
  AgentUsageForecastHealth,
  AgentUsageScreenBaseProps,
  AgentUsageScreenData,
  AgentUsageScreenLabels,
  AgentUsageTone,
} from "./agent-usage-screen.types.js";

const USAGE_TONE_CYCLE: readonly AgentUsageTone[] = [
  "primary",
  "success",
  "warning",
  "info",
  "destructive",
];

export const DEFAULT_AGENT_USAGE_LABELS: AgentUsageScreenLabels = {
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

export const isAgentUsageDataEmpty = (data?: AgentUsageScreenData): boolean => {
  if (!data) return true;
  return (
    data.dailySeries.length === 0 &&
    data.byProject.length === 0 &&
    data.byModel.length === 0 &&
    data.budget.currentSpend === 0
  );
};

export const resolveAgentUsageTone = (
  tone: AgentUsageTone | undefined,
  index: number,
): AgentUsageTone => tone ?? USAGE_TONE_CYCLE[index % USAGE_TONE_CYCLE.length] ?? "primary";

export const formatAgentUsageCurrency = (
  amount: number,
  symbol: string,
  formatter?: (val: number) => string,
): string => {
  if (formatter) return formatter(amount);
  const abs = Math.abs(amount);
  const fixed = abs >= 1000 ? Math.round(amount).toLocaleString() : amount.toFixed(2);
  return `${symbol}${fixed}`;
};

export const formatAgentUsageCount = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export interface AgentUsageForecastSummary {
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

export const computeAgentUsageForecast = (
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

export const sortAgentUsageAllocations = (
  items: readonly AgentUsageAllocationItem[],
): readonly AgentUsageAllocationItem[] => {
  const sorted = [...items];
  sorted.sort((a, b) => b.spend - a.spend);
  return sorted;
};

export const buildBudgetPresets = (currentLimit: number): readonly number[] => {
  const base = Math.max(100, Math.round(currentLimit / 100) * 100);
  const raw = [Math.round(base * 0.8), base, Math.round(base * 1.25), Math.round(base * 1.5)];
  return raw.filter((val, idx) => val > 0 && raw.indexOf(val) === idx);
};

export const useAgentUsageControlledState = <T>(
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

export const stripAgentUsageProps = (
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
