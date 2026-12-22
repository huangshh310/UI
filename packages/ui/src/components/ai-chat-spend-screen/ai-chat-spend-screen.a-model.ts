/**
 * AiChatSpendScreen 纯函数预算沙盘重算模型、SVG 趋势图几何计算与默认文案。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AiChatSpendScreenBaseProps,
  AiChatSpendScreenData,
  AiChatSpendScreenLabels,
  SpendBudgetTone,
  SpendLeverWeights,
  SpendOptimizationLevers,
  SpendSimulationResult,
  SpendWeeklyPoint,
} from "./ai-chat-spend-screen.types.js";

export const DEFAULT_SPEND_LEVERS: SpendOptimizationLevers = {
  routingRatio: 35,
  cacheHitRate: 45,
  batchEnabled: true,
  batchRatio: 20,
};

export const DEFAULT_SPEND_SCREEN_LABELS: AiChatSpendScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  threadRegion: "成本分析对话流",
  sandboxRegion: "预算优化沙盘",
  budgetLabel: "月度预算",
  budgetHealthy: "预算可控",
  budgetCaution: "接近上限",
  budgetOver: "超出预算",
  baselineMetric: "基准月度开销",
  projectedMetric: "优化后预计月开销",
  monthlySavingsMetric: "预计月度节省",
  annualSavingsMetric: "预计年化节省",
  breakdownHeading: "推理开销占比拆分",
  breakdownTabsLabel: "开销占比聚合维度",
  providerTab: "按供应商",
  modelTab: "按模型",
  trendHeading: "周度消耗与优化预测",
  trendChartLabel: "周度实际消耗与优化预测对比曲线图",
  actualSeries: "当前消耗",
  optimizedSeries: "优化后预测",
  sandboxHeading: "三杠杆优化沙盘",
  sandboxSubtitle: "拖动杠杆实时重算预计节省额与趋势曲线",
  routingLeverLabel: "轻量模型路由比例",
  routingLeverHint: "将分类、摘要等低复杂度请求分流至轻量引擎",
  cacheLeverLabel: "提示词缓存命中率",
  cacheLeverHint: "复用系统指令与高频上下文前缀以降低重复计费",
  batchSwitchLabel: "启用离线批处理折扣",
  batchLeverLabel: "批量任务迁移比例",
  batchLeverHint: "非实时评测与离线抽取走批处理队列享半价折算",
  leverSavingsPrefix: "预计月省",
  resetAction: "重置参数",
  applyPlanAction: "应用优化方案",
  appliedBadge: "方案已应用",
  composerLabel: "继续追问成本方案",
  composerPlaceholder: "继续追问：如“测算开启缓存后的首字延迟影响”",
  sendAction: "发送",
  userRole: "你",
  plannerRole: "成本规划助手",
  justNow: "刚刚",
};

export const SPEND_CHART_W = 520;
export const SPEND_CHART_H = 176;
const PAD_L = 46;
const PAD_R = 16;
const PAD_T = 14;
const PAD_B = 26;

export const isSpendScreenDataEmpty = (data?: AiChatSpendScreenData): boolean => {
  if (!data) return true;
  return (
    data.baselineMonthlySpend <= 0 &&
    data.allocations.length === 0 &&
    data.weeklyTrend.length === 0 &&
    data.messages.length === 0
  );
};

export const defaultFormatSpendValue = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(2)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

export const resolveBudgetTone = (projected: number, budget: number): SpendBudgetTone => {
  if (budget <= 0) return "healthy";
  const ratio = projected / budget;
  if (ratio > 1) return "over";
  if (ratio >= 0.88) return "caution";
  return "healthy";
};

const clampPercent = (value: number, max: number): number =>
  Math.min(max, Math.max(0, Math.round(value)));

export const mergeSpendLevers = (
  base?: Partial<SpendOptimizationLevers>,
): SpendOptimizationLevers => ({
  routingRatio: clampPercent(base?.routingRatio ?? DEFAULT_SPEND_LEVERS.routingRatio, 80),
  cacheHitRate: clampPercent(base?.cacheHitRate ?? DEFAULT_SPEND_LEVERS.cacheHitRate, 90),
  batchEnabled: base?.batchEnabled ?? DEFAULT_SPEND_LEVERS.batchEnabled,
  batchRatio: clampPercent(base?.batchRatio ?? DEFAULT_SPEND_LEVERS.batchRatio, 60),
});

/** 依据三项优化杠杆纯数学重算月度节省与周度优化曲线 */
export const simulateSpendPlan = (
  baselineMonthly: number,
  weeklyTrend: readonly SpendWeeklyPoint[],
  levers: SpendOptimizationLevers,
  weights?: SpendLeverWeights,
): SpendSimulationResult => {
  const routingW = weights?.routingImpact ?? 0.34;
  const cacheW = weights?.cacheImpact ?? 0.24;
  const batchW = weights?.batchImpact ?? 0.22;

  const routingSave = baselineMonthly * (levers.routingRatio / 100) * routingW;
  const cacheSave = baselineMonthly * (levers.cacheHitRate / 100) * cacheW;
  const batchSave = levers.batchEnabled ? baselineMonthly * (levers.batchRatio / 100) * batchW : 0;

  const maxCap = baselineMonthly * 0.72;
  const monthlySavings = Math.min(maxCap, Math.round(routingSave + cacheSave + batchSave));
  const projectedMonthly = Math.max(0, Math.round(baselineMonthly - monthlySavings));
  const savingsPercent = baselineMonthly > 0 ? (monthlySavings / baselineMonthly) * 100 : 0;
  const keepFactor = baselineMonthly > 0 ? projectedMonthly / baselineMonthly : 1;

  const projectedWeekly = weeklyTrend.map((pt) => ({
    id: pt.id,
    week: pt.week,
    actual: pt.actual,
    optimized: Math.round(pt.actual * keepFactor),
  }));

  return {
    baselineMonthly,
    projectedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercent,
    leverSavings: {
      routing: Math.round(routingSave),
      cache: Math.round(cacheSave),
      batch: Math.round(batchSave),
    },
    projectedWeekly,
  };
};

const pathFromCoords = (coords: readonly { x: number; y: number }[]): string =>
  coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

export const computeSpendTrendGeometry = (
  series: readonly { id: string; week: string; actual: number; optimized: number }[],
) => {
  const values = series.flatMap((item) => [item.actual, item.optimized]);
  const maxVal = values.length > 0 ? Math.max(...values) : 100;
  const high = Math.max(10, Math.ceil(maxVal * 1.12));
  const innerW = SPEND_CHART_W - PAD_L - PAD_R;
  const innerH = SPEND_CHART_H - PAD_T - PAD_B;
  const toY = (val: number) => PAD_T + innerH - (val / high) * innerH;
  const toX = (idx: number) =>
    series.length <= 1 ? PAD_L + innerW / 2 : PAD_L + (idx / (series.length - 1)) * innerW;

  const points = series.map((item, idx) => ({
    ...item,
    x: toX(idx),
    actualY: toY(item.actual),
    optimizedY: toY(item.optimized),
  }));
  const ticks = [0, 0.5, 1].map((r) => ({ value: high * r, y: toY(high * r) }));
  const upper = points.map((pt) => `${pt.x.toFixed(1)},${pt.actualY.toFixed(1)}`);
  const lower = points.map((_, idx) => {
    const pt = points[points.length - 1 - idx]!;
    return `${pt.x.toFixed(1)},${pt.optimizedY.toFixed(1)}`;
  });

  return {
    points,
    ticks,
    actualPath: pathFromCoords(points.map((pt) => ({ x: pt.x, y: pt.actualY }))),
    optimizedPath: pathFromCoords(points.map((pt) => ({ x: pt.x, y: pt.optimizedY }))),
    savingsBand: [...upper, ...lower].join(" "),
  };
};

export const useSpendControlledState = <T>(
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

export const stripSpendControlProps = (
  props: AiChatSpendScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    shell: _shell,
    shellData: _shellData,
    levers: _levers,
    defaultLevers: _defaultLevers,
    onLeversChange: _onLeversChange,
    breakdownBy: _breakdownBy,
    defaultBreakdownBy: _defaultBreakdownBy,
    onBreakdownByChange: _onBreakdownByChange,
    onApplyPlan: _onApplyPlan,
    onResetLevers: _onResetLevers,
    onSendPrompt: _onSendPrompt,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...domProps
  } = props;
  return domProps;
};
