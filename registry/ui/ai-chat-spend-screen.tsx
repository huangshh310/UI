// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatSpendScreen：AI 成本分析与预算沙盘对话台。
 * 展示按供应商与模型的推理开销占比、周度消耗与优化预测曲线，
 * 并内置三杠杆交互沙盘（轻量模型路由比例、提示词缓存命中率、批量任务折扣开关与比例），
 * 拖动杠杆实时重算月度节省额与预测曲线，支持 onApplyPlan 应用方案。
 */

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
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  LayoutGrid,
  Mic,
  Plus,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const spendScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const spendBudgetToneVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
  {
    variants: {
      tone: {
        healthy: "bg-success/12 text-success",
        caution: "bg-warning/14 text-warning",
        over: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "healthy" },
  },
);

export const spendSwitchTrackVariants = cva(
  "box-border relative inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      checked: {
        true: "bg-signal",
        false: "bg-secondary",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const spendHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const spendComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const spendScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto px-6 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const spendTabButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const spendSliderClass =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-signal outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendPrimaryButtonClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendSecondaryButtonClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendInputClass =
  "box-border w-full min-w-0 border-0 bg-transparent py-1 text-[13px] text-foreground placeholder:text-muted-foreground outline-none";

export const spendSendButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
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
const DEFAULT_SPEND_LEVERS: SpendOptimizationLevers = {
  routingRatio: 35,
  cacheHitRate: 45,
  batchEnabled: true,
  batchRatio: 20,
};

const DEFAULT_SPEND_SCREEN_LABELS: AiChatSpendScreenLabels = {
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

const SPEND_CHART_W = 520;
const SPEND_CHART_H = 176;
const PAD_L = 46;
const PAD_R = 16;
const PAD_T = 14;
const PAD_B = 26;

const isSpendScreenDataEmpty = (data?: AiChatSpendScreenData): boolean => {
  if (!data) return true;
  return (
    data.baselineMonthlySpend <= 0 &&
    data.allocations.length === 0 &&
    data.weeklyTrend.length === 0 &&
    data.messages.length === 0
  );
};

const defaultFormatSpendValue = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 10000) return `¥${(value / 10000).toFixed(2)}万`;
  return `¥${new Intl.NumberFormat().format(Math.round(value))}`;
};

const resolveBudgetTone = (projected: number, budget: number): SpendBudgetTone => {
  if (budget <= 0) return "healthy";
  const ratio = projected / budget;
  if (ratio > 1) return "over";
  if (ratio >= 0.88) return "caution";
  return "healthy";
};

const clampPercent = (value: number, max: number): number =>
  Math.min(max, Math.max(0, Math.round(value)));

const mergeSpendLevers = (base?: Partial<SpendOptimizationLevers>): SpendOptimizationLevers => ({
  routingRatio: clampPercent(base?.routingRatio ?? DEFAULT_SPEND_LEVERS.routingRatio, 80),
  cacheHitRate: clampPercent(base?.cacheHitRate ?? DEFAULT_SPEND_LEVERS.cacheHitRate, 90),
  batchEnabled: base?.batchEnabled ?? DEFAULT_SPEND_LEVERS.batchEnabled,
  batchRatio: clampPercent(base?.batchRatio ?? DEFAULT_SPEND_LEVERS.batchRatio, 60),
});

/** 依据三项优化杠杆纯数学重算月度节省与周度优化曲线 */
const simulateSpendPlan = (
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

const computeSpendTrendGeometry = (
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

const useSpendControlledState = <T,>(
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

const stripSpendControlProps = (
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
const ALLOCATION_BAR_PALETTE = [
  "bg-palette-amber",
  "bg-palette-teal",
  "bg-palette-blue",
  "bg-palette-purple",
] as const;

const AllocationRow = ({
  item,
  index,
  formatValue,
}: {
  item: SpendAllocationItem;
  index: number;
  formatValue: (v: number) => string;
}) => {
  const pct = Math.min(100, Math.max(0, item.share));
  const tone = ALLOCATION_BAR_PALETTE[index % ALLOCATION_BAR_PALETTE.length];
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-foreground">{item.name}</span>
          {item.dimension === "model" && (
            <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {item.provider}
            </span>
          )}
          {item.requestsLabel && (
            <span className="hidden text-[11px] text-muted-foreground @[480px]:inline">
              {item.requestsLabel}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 tabular-nums">
          <span className="font-semibold text-foreground">{formatValue(item.spend)}</span>
          <span className="w-10 text-right text-[11px] text-muted-foreground">
            {pct.toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-fast)",
            tone,
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

interface SpendBreakdownCardProps {
  allocations: readonly SpendAllocationItem[];
  dimension: SpendBreakdownDimension;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
  onDimensionChange: (dimension: SpendBreakdownDimension) => void;
}

const SpendDimensionTabs = ({
  dimension,
  labels,
  onChange,
}: {
  dimension: SpendBreakdownDimension;
  labels: AiChatSpendScreenLabels;
  onChange: (dimension: SpendBreakdownDimension) => void;
}) => (
  <div
    role="tablist"
    aria-label={labels.breakdownTabsLabel}
    className="inline-flex items-center gap-0.5 rounded-lg bg-secondary/80 p-0.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={dimension === "provider"}
      onClick={() => onChange("provider")}
      className={spendTabButtonClass}
    >
      {labels.providerTab}
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={dimension === "model"}
      onClick={() => onChange("model")}
      className={spendTabButtonClass}
    >
      {labels.modelTab}
    </button>
  </div>
);

const SpendBreakdownCard = ({
  allocations,
  dimension,
  labels,
  formatValue,
  onDimensionChange,
}: SpendBreakdownCardProps) => {
  const filtered = useMemo(() => {
    const matched = allocations.filter((item) => item.dimension === dimension);
    return matched.length > 0 ? matched : allocations;
  }, [allocations, dimension]);

  return (
    <div
      data-slot="spend-breakdown-card"
      className={`${spendHairlineCardClass} flex flex-col gap-3 p-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">{labels.breakdownHeading}</h3>
        <SpendDimensionTabs dimension={dimension} labels={labels} onChange={onDimensionChange} />
      </div>
      <div className="flex flex-col gap-2.5">
        {filtered.map((item, index) => (
          <AllocationRow key={item.id} item={item} index={index} formatValue={formatValue} />
        ))}
      </div>
    </div>
  );
};

type SpendTrendGeo = ReturnType<typeof computeSpendTrendGeometry>;

const SpendTrendTicks = ({
  ticks,
  formatValue,
}: {
  ticks: SpendTrendGeo["ticks"];
  formatValue: (v: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={46}
          x2={SPEND_CHART_W - 16}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.6}
          strokeWidth={1}
        />
        <text
          x={40}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatValue(tick.value)}
        </text>
      </g>
    ))}
  </>
);

const SpendTrendDots = ({ points }: { points: SpendTrendGeo["points"] }) => (
  <>
    {points.map((pt) => (
      <g key={pt.id}>
        <circle
          cx={pt.x}
          cy={pt.optimizedY}
          r={3}
          fill="var(--ui-card)"
          stroke="var(--ui-signal)"
          strokeWidth={2}
        />
        <text
          x={pt.x}
          y={SPEND_CHART_H - 7}
          textAnchor="middle"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {pt.week}
        </text>
      </g>
    ))}
  </>
);

const SpendTrendSvg = ({
  geo,
  ariaLabel,
  formatValue,
}: {
  geo: SpendTrendGeo;
  ariaLabel: string;
  formatValue: (v: number) => string;
}) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${SPEND_CHART_W} ${SPEND_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <SpendTrendTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.savingsBand && (
        <polygon points={geo.savingsBand} fill="var(--ui-signal)" fillOpacity={0.12} />
      )}
      <path
        d={geo.actualPath}
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeOpacity={0.65}
        strokeWidth={1.6}
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d={geo.optimizedPath}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={2.25}
        strokeLinecap="round"
      />
      <SpendTrendDots points={geo.points} />
    </svg>
  </figure>
);

const SpendTrendChart = ({
  result,
  labels,
  formatValue,
}: {
  result: SpendSimulationResult;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const geo = useMemo(
    () => computeSpendTrendGeometry(result.projectedWeekly),
    [result.projectedWeekly],
  );

  return (
    <div
      data-slot="spend-trend-chart"
      className={`${spendHairlineCardClass} flex flex-col gap-3 p-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">{labels.trendHeading}</h3>
        <div className="flex items-center gap-3.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-0.5 w-3.5 border-t border-dashed border-muted-foreground/70"
            />
            {labels.actualSeries}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-signal" />
            {labels.optimizedSeries}
          </span>
        </div>
      </div>
      <SpendTrendSvg geo={geo} ariaLabel={labels.trendChartLabel} formatValue={formatValue} />
    </div>
  );
};
interface SliderControlRowProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  savingText: string;
  onChange: (next: number) => void;
}

const SpendLeverSliderRow = (p: SliderControlRowProps) => (
  <div className="flex flex-col gap-2 px-4 py-3">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <label htmlFor={p.id} className="block text-[12.5px] font-medium text-foreground">
          {p.label}
        </label>
        <span className="block text-[11px] text-muted-foreground">{p.hint}</span>
      </div>
      <span className="shrink-0 text-[12px] font-semibold text-success tabular-nums">
        {p.savingText}
      </span>
    </div>
    <div className="flex items-center gap-3">
      <input
        id={p.id}
        type="range"
        min={p.min}
        max={p.max}
        step={p.step ?? 5}
        value={p.value}
        disabled={p.disabled}
        aria-valuetext={`${p.value}%`}
        onChange={(event) => p.onChange(Number(event.target.value))}
        className={spendSliderClass}
      />
      <span className="w-9 shrink-0 text-right text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {p.value}%
      </span>
    </div>
  </div>
);

interface BatchDiscountSectionProps {
  batchId: string;
  levers: SpendOptimizationLevers;
  savingText: string;
  labels: AiChatSpendScreenLabels;
  onUpdateLevers: (patch: Partial<SpendOptimizationLevers>) => void;
}

const BatchSwitchButton = ({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={spendSwitchTrackVariants({ checked })}
  >
    <span
      aria-hidden="true"
      className={cn(
        "size-4 rounded-full bg-card shadow-2xs transition-transform duration-(--ui-duration-fast)",
        checked ? "translate-x-4" : "translate-x-0",
      )}
    />
  </button>
);

const BatchDiscountSection = (p: BatchDiscountSectionProps) => (
  <div className="flex flex-col gap-2.5 px-4 py-3">
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <label htmlFor={p.batchId} className="block text-[12.5px] font-medium text-foreground">
          {p.labels.batchSwitchLabel}
        </label>
        <span className="block text-[11px] text-muted-foreground">{p.labels.batchLeverHint}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="text-[12px] font-semibold text-success tabular-nums">{p.savingText}</span>
        <BatchSwitchButton
          checked={p.levers.batchEnabled}
          label={p.labels.batchSwitchLabel}
          onToggle={() => p.onUpdateLevers({ batchEnabled: !p.levers.batchEnabled })}
        />
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-[11px] text-muted-foreground">{p.labels.batchLeverLabel}</span>
      <input
        id={p.batchId}
        type="range"
        min={0}
        max={60}
        step={5}
        value={p.levers.batchRatio}
        disabled={!p.levers.batchEnabled}
        aria-label={p.labels.batchLeverLabel}
        aria-valuetext={`${p.levers.batchRatio}%`}
        onChange={(event) => p.onUpdateLevers({ batchRatio: Number(event.target.value) })}
        className={spendSliderClass}
      />
      <span className="w-9 shrink-0 text-right text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {p.levers.batchRatio}%
      </span>
    </div>
  </div>
);

const SpendSandboxFooter = ({
  result,
  applied,
  labels,
  formatValue,
  onReset,
  onApply,
}: Pick<
  SpendSandboxPanelProps,
  "result" | "applied" | "labels" | "formatValue" | "onReset" | "onApply"
>) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
    <div className="flex items-center gap-2 text-[12px] text-muted-foreground tabular-nums">
      <span>
        {labels.projectedMetric}{" "}
        <strong className="font-semibold text-foreground">
          {formatValue(result.projectedMonthly)}
        </strong>{" "}
        / {formatValue(result.baselineMonthly)}
      </span>
      {applied && (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
          <Check aria-hidden="true" className="size-3" />
          {labels.appliedBadge}
        </span>
      )}
    </div>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onReset} className={spendSecondaryButtonClass}>
        <RotateCcw aria-hidden="true" className="size-3 text-muted-foreground" />
        <span>{labels.resetAction}</span>
      </button>
      <button type="button" onClick={onApply} className={spendPrimaryButtonClass}>
        <span>{labels.applyPlanAction}</span>
      </button>
    </div>
  </div>
);

interface SpendSandboxPanelProps {
  uid: string;
  levers: SpendOptimizationLevers;
  result: SpendSimulationResult;
  applied: boolean;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
  onUpdateLevers: (patch: Partial<SpendOptimizationLevers>) => void;
  onReset: () => void;
  onApply: () => void;
}

const SandboxLeversCard = (p: SpendSandboxPanelProps) => {
  const routingId = useId();
  const cacheId = useId();
  const batchId = useId();
  return (
    <div className={`${spendHairlineCardClass} divide-y divide-border/60 overflow-hidden`}>
      <fieldset className="m-0 divide-y divide-border/60 border-0 p-0">
        <legend className="sr-only">{p.labels.sandboxHeading}</legend>
        <SpendLeverSliderRow
          id={routingId}
          label={p.labels.routingLeverLabel}
          hint={p.labels.routingLeverHint}
          value={p.levers.routingRatio}
          min={0}
          max={80}
          savingText={`-${p.formatValue(p.result.leverSavings.routing)}`}
          onChange={(routingRatio) => p.onUpdateLevers({ routingRatio })}
        />
        <SpendLeverSliderRow
          id={cacheId}
          label={p.labels.cacheLeverLabel}
          hint={p.labels.cacheLeverHint}
          value={p.levers.cacheHitRate}
          min={0}
          max={90}
          savingText={`-${p.formatValue(p.result.leverSavings.cache)}`}
          onChange={(cacheHitRate) => p.onUpdateLevers({ cacheHitRate })}
        />
        <BatchDiscountSection
          batchId={batchId}
          levers={p.levers}
          savingText={`-${p.formatValue(p.result.leverSavings.batch)}`}
          labels={p.labels}
          onUpdateLevers={p.onUpdateLevers}
        />
      </fieldset>
    </div>
  );
};

const SpendSandboxPanel = (p: SpendSandboxPanelProps) => (
  <section
    aria-label={`${p.labels.sandboxRegion} (${p.uid})`}
    data-slot="spend-sandbox-panel"
    className="flex flex-col gap-3"
  >
    <SandboxLeversCard {...p} />
    <SpendSandboxFooter
      result={p.result}
      applied={p.applied}
      labels={p.labels}
      formatValue={p.formatValue}
      onReset={p.onReset}
      onApply={p.onApply}
    />
  </section>
);
const SpendSummaryStrip = ({
  result,
  labels,
  formatValue,
}: {
  result: SpendSimulationResult;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <div data-slot="spend-summary-strip" className="grid grid-cols-2 gap-2.5 @[620px]:grid-cols-4">
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.baselineMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
        {formatValue(result.baselineMonthly)}
      </span>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.projectedMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-signal tabular-nums">
        {formatValue(result.projectedMonthly)}
      </span>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.monthlySavingsMetric}</span>
      <div className="flex items-baseline gap-1.5 tabular-nums">
        <span
          data-slot="spend-monthly-savings"
          className="text-[16px] font-semibold tracking-tight text-success"
        >
          {formatValue(result.monthlySavings)}
        </span>
        <span className="rounded-full bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">
          -{result.savingsPercent.toFixed(1)}%
        </span>
      </div>
    </div>
    <div className={`${spendHairlineCardClass} flex flex-col gap-1 p-3`}>
      <span className="text-[11px] text-muted-foreground">{labels.annualSavingsMetric}</span>
      <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
        {formatValue(result.annualSavings)}
      </span>
    </div>
  </div>
);

interface SpendHeaderBarProps {
  title: string;
  subtitle?: string;
  billingPeriod?: string;
  monthlyBudget: number;
  projectedMonthly: number;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
}

const SpendHeaderBar = ({
  title,
  billingPeriod,
  monthlyBudget,
  projectedMonthly,
  labels,
  formatValue,
}: SpendHeaderBarProps) => {
  const tone = resolveBudgetTone(projectedMonthly, monthlyBudget);
  const toneText =
    tone === "over"
      ? labels.budgetOver
      : tone === "caution"
        ? labels.budgetCaution
        : labels.budgetHealthy;

  return (
    <header
      data-slot="spend-screen-header"
      className="flex h-12 shrink-0 items-center justify-between gap-3 px-5"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{title}</h2>
        {billingPeriod && (
          <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {billingPeriod}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 text-[11.5px] tabular-nums">
        <span className="text-muted-foreground">
          {labels.budgetLabel} {formatValue(monthlyBudget)}
        </span>
        <span className={spendBudgetToneVariants({ tone })}>{toneText}</span>
      </div>
    </header>
  );
};

const SpendMessageList = ({
  messages,
  labels,
}: {
  messages: readonly SpendChatMessage[];
  labels: AiChatSpendScreenLabels;
}) => (
  <div data-slot="spend-message-list" className="flex flex-col gap-4">
    {messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} className="flex justify-end">
          <div className="max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
            <p className="m-0">{message.content}</p>
          </div>
        </div>
      ) : (
        <article key={message.id} className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
            <span className="font-medium text-foreground">{labels.plannerRole}</span>
            {message.timestamp && (
              <span className="text-[11px] tabular-nums">{message.timestamp}</span>
            )}
          </div>
          <p className="m-0 text-[13px] leading-[1.65] text-foreground">{message.content}</p>
          {message.highlights && message.highlights.length > 0 && (
            <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[12px] leading-relaxed text-muted-foreground">
              {message.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </article>
      ),
    )}
  </div>
);

interface SpendPromptComposerProps {
  followUps: readonly string[];
  labels: AiChatSpendScreenLabels;
  onSubmitPrompt: (prompt: string) => void;
}

const SpendComposerToolbar = ({
  canSubmit,
  sendLabel,
}: {
  canSubmit: boolean;
  sendLabel: string;
}) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label={sendLabel}
        className={spendSendButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

const SpendPromptComposer = ({ followUps, labels, onSubmitPrompt }: SpendPromptComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSubmitPrompt(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="spend-prompt-composer" className="shrink-0 bg-card px-6 pt-1 pb-4">
      <div className="mx-auto flex w-full max-w-[700px] flex-col gap-2">
        {followUps.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {followUps.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onSubmitPrompt(item)}
                className={spendChipButtonClass}
              >
                <span>{item}</span>
                <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className={spendComposerCardClass}>
          <input
            type="text"
            aria-label={labels.composerLabel}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={spendInputClass}
          />
          <SpendComposerToolbar canSubmit={Boolean(draft.trim())} sendLabel={labels.sendAction} />
        </form>
      </div>
    </div>
  );
};
const EMPTY_SPEND_DATA: AiChatSpendScreenData = {
  title: "",
  monthlyBudget: 0,
  baselineMonthlySpend: 0,
  allocations: [],
  weeklyTrend: [],
  messages: [],
};

const useSpendScreenState = <TSource,>(props: AiChatSpendScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatSpendScreenData, TSource>(props);
  const model = adapted ?? EMPTY_SPEND_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_SPEND_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isSpendScreenDataEmpty(adapted));
  const initialLevers = useMemo(
    () => mergeSpendLevers(props.defaultLevers ?? model.defaultLevers),
    [props.defaultLevers, model.defaultLevers],
  );
  const [levers, setLevers] = useSpendControlledState<SpendOptimizationLevers>(
    props.levers,
    initialLevers,
    props.onLeversChange,
  );
  const [dimension, setDimension] = useSpendControlledState<SpendBreakdownDimension>(
    props.breakdownBy,
    props.defaultBreakdownBy ?? "provider",
    props.onBreakdownByChange,
  );
  const [applied, setApplied] = useState(false);
  const [extraMessages, setExtraMessages] = useState<SpendChatMessage[]>([]);
  const result = useMemo(
    () =>
      simulateSpendPlan(model.baselineMonthlySpend, model.weeklyTrend, levers, model.leverWeights),
    [model.baselineMonthlySpend, model.weeklyTrend, levers, model.leverWeights],
  );
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );

  return {
    model,
    labels,
    resolvedStatus,
    initialLevers,
    levers,
    setLevers,
    dimension,
    setDimension,
    applied,
    setApplied,
    result,
    allMessages,
    setExtraMessages,
  };
};

type SpendDerivedState = ReturnType<typeof useSpendScreenState>;

interface SpendSurfaceProps {
  props: AiChatSpendScreenBaseProps;
  s: SpendDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const useSpendActions = (props: AiChatSpendScreenBaseProps, s: SpendDerivedState) => ({
  updateLevers: (patch: Partial<SpendOptimizationLevers>) => {
    s.setApplied(false);
    s.setLevers({ ...s.levers, ...patch });
  },
  handleReset: () => {
    s.setApplied(false);
    s.setLevers(s.initialLevers);
    props.onResetLevers?.(s.initialLevers);
  },
  handleApply: () => {
    s.setApplied(true);
    props.onApplyPlan?.({ levers: s.levers, result: s.result });
  },
  handleSend: (prompt: string) => {
    s.setExtraMessages((prev) => [
      ...prev,
      {
        id: `spend-user-${prev.length + 1}`,
        role: "user",
        content: prompt,
        timestamp: s.labels.justNow,
      },
    ]);
    props.onSendPrompt?.(prompt, { levers: s.levers, result: s.result });
  },
});

const SpendThreadBody = ({
  s,
  uid,
  formatValue,
  actions,
}: {
  s: SpendDerivedState;
  uid: string;
  formatValue: (v: number) => string;
  actions: ReturnType<typeof useSpendActions>;
}) => (
  <section
    aria-label={`${s.labels.threadRegion} (${uid})`}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={spendScrollAreaClass}
  >
    <div className="mx-auto flex w-full max-w-[700px] flex-col gap-4">
      <SpendMessageList messages={s.allMessages} labels={s.labels} />
      <SpendSummaryStrip result={s.result} labels={s.labels} formatValue={formatValue} />
      <SpendSandboxPanel
        uid={uid}
        levers={s.levers}
        result={s.result}
        applied={s.applied}
        labels={s.labels}
        formatValue={formatValue}
        onUpdateLevers={actions.updateLevers}
        onReset={actions.handleReset}
        onApply={actions.handleApply}
      />
      <SpendTrendChart result={s.result} labels={s.labels} formatValue={formatValue} />
      <SpendBreakdownCard
        allocations={s.model.allocations}
        dimension={s.dimension}
        labels={s.labels}
        formatValue={formatValue}
        onDimensionChange={s.setDimension}
      />
    </div>
  </section>
);

const SpendScreenSurface = ({ props, s, uid, inShell, formatValue }: SpendSurfaceProps) => {
  const actions = useSpendActions(props, s);
  return (
    <div data-slot="ai-chat-spend-screen-body" className={spendScreenRootVariants({ inShell })}>
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <SpendHeaderBar
          title={s.model.title}
          subtitle={s.model.subtitle}
          billingPeriod={s.model.billingPeriod}
          monthlyBudget={s.model.monthlyBudget}
          projectedMonthly={s.result.projectedMonthly}
          labels={s.labels}
          formatValue={formatValue}
        />
        <SpendThreadBody s={s} uid={uid} formatValue={formatValue} actions={actions} />
        <SpendPromptComposer
          followUps={s.model.followUps ?? []}
          labels={s.labels}
          onSubmitPrompt={actions.handleSend}
        />
      </DataState>
    </div>
  );
};

export const AiChatSpendScreen = <TSource = AiChatSpendScreenData,>(
  props: AiChatSpendScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatSpendValue;
  const s = useSpendScreenState(props);
  const body = (
    <SpendScreenSurface props={props} s={s} uid={uid} inShell={inShell} formatValue={formatValue} />
  );

  return (
    <div
      {...stripSpendControlProps(props)}
      data-slot="ai-chat-spend-screen"
      data-status={s.resolvedStatus}
      data-shell={props.shell || "none"}
      aria-busy={s.resolvedStatus === "loading" || undefined}
      className={cn("w-full min-w-0", props.className)}
    >
      {props.shell ? (
        <AppShell
          frame={props.shell}
          data={props.shellData}
          defaultSidebarCollapsed
          showWorkspace={false}
          header={false}
        >
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};
