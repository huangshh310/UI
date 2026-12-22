/**
 * AiChatSpendScreen 公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 开销占比聚合维度 */
export type SpendBreakdownDimension = "provider" | "model";

/** 预算健康状态 */
export type SpendBudgetTone = "healthy" | "caution" | "over";

/** 供应商或模型维度的开销明细 */
export interface SpendAllocationItem {
  id: string;
  name: string;
  provider: string;
  dimension: SpendBreakdownDimension;
  spend: number;
  share: number;
  requestsLabel?: string;
}

/** 周度消耗趋势数据点 */
export interface SpendWeeklyPoint {
  id: string;
  week: string;
  actual: number;
}

/** 三杠杆成本优化沙盘参数 */
export interface SpendOptimizationLevers {
  /** 轻量模型路由比例（0 - 80） */
  routingRatio: number;
  /** 提示词缓存命中率（0 - 90） */
  cacheHitRate: number;
  /** 是否开启批量任务异步折扣 */
  batchEnabled: boolean;
  /** 批量任务迁移比例（0 - 60） */
  batchRatio: number;
}

/** 各杠杆对总月开销的折算权重系数（0 - 1） */
export interface SpendLeverWeights {
  routingImpact?: number;
  cacheImpact?: number;
  batchImpact?: number;
}

/** 沙盘实时计算结果 */
export interface SpendSimulationResult {
  baselineMonthly: number;
  projectedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
  leverSavings: {
    routing: number;
    cache: number;
    batch: number;
  };
  projectedWeekly: readonly {
    id: string;
    week: string;
    actual: number;
    optimized: number;
  }[];
}

/** 应用方案回调载荷 */
export interface SpendAppliedPlanPayload {
  levers: SpendOptimizationLevers;
  result: SpendSimulationResult;
}

/** 成本分析对话流消息 */
export interface SpendChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  highlights?: readonly string[];
}

/** AiChatSpendScreen 数据模型 */
export interface AiChatSpendScreenData {
  title: string;
  subtitle?: string;
  billingPeriod?: string;
  monthlyBudget: number;
  baselineMonthlySpend: number;
  defaultLevers?: Partial<SpendOptimizationLevers>;
  leverWeights?: SpendLeverWeights;
  allocations: readonly SpendAllocationItem[];
  weeklyTrend: readonly SpendWeeklyPoint[];
  messages: readonly SpendChatMessage[];
  followUps?: readonly string[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AiChatSpendScreenLabels extends DataStateLabels {
  threadRegion: string;
  sandboxRegion: string;
  budgetLabel: string;
  budgetHealthy: string;
  budgetCaution: string;
  budgetOver: string;
  baselineMetric: string;
  projectedMetric: string;
  monthlySavingsMetric: string;
  annualSavingsMetric: string;
  breakdownHeading: string;
  breakdownTabsLabel: string;
  providerTab: string;
  modelTab: string;
  trendHeading: string;
  trendChartLabel: string;
  actualSeries: string;
  optimizedSeries: string;
  sandboxHeading: string;
  sandboxSubtitle: string;
  routingLeverLabel: string;
  routingLeverHint: string;
  cacheLeverLabel: string;
  cacheLeverHint: string;
  batchSwitchLabel: string;
  batchLeverLabel: string;
  batchLeverHint: string;
  leverSavingsPrefix: string;
  resetAction: string;
  applyPlanAction: string;
  appliedBadge: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  userRole: string;
  plannerRole: string;
  justNow: string;
}

export interface AiChatSpendScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时不包裹外壳 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时透传给 AppShell 的导航数据 */
  shellData?: AppShellData;
  /** 受控优化杠杆参数 */
  levers?: SpendOptimizationLevers;
  /** 非受控初始杠杆参数 */
  defaultLevers?: Partial<SpendOptimizationLevers>;
  /** 杠杆参数变更回调 */
  onLeversChange?: (levers: SpendOptimizationLevers) => void;
  /** 受控占比查看维度 */
  breakdownBy?: SpendBreakdownDimension;
  /** 非受控初始占比维度 */
  defaultBreakdownBy?: SpendBreakdownDimension;
  /** 切换占比维度回调 */
  onBreakdownByChange?: (dimension: SpendBreakdownDimension) => void;
  /** 点击应用优化方案回调 */
  onApplyPlan?: (payload: SpendAppliedPlanPayload) => void;
  /** 重置沙盘回调 */
  onResetLevers?: (levers: SpendOptimizationLevers) => void;
  /** 提交预算追问回调 */
  onSendPrompt?: (prompt: string, plan: SpendAppliedPlanPayload) => void;
  /** 自定义金额格式化函数 */
  formatValue?: (v: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatSpendScreenLabels>;
}

export type AiChatSpendScreenProps<TSource = AiChatSpendScreenData> = AiChatSpendScreenBaseProps &
  DataSourceProps<AiChatSpendScreenData, TSource>;
