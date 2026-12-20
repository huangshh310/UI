import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type StatsOverviewVariant = "cards" | "bento" | "minimal";

export type StatsOverviewColumns = 2 | 4;

export type StatsMetricTone = "positive" | "warning" | "negative";

export type StatsMetricDirection = "up" | "down";

export interface StatsPeriodOption {
  id: string;
  label: string;
  compareLabel?: string;
}

export interface StatsOverviewItem {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  /** 趋势变化文本，如 "+14.2%" 或 "-5ms" */
  delta?: string;
  tone?: StatsMetricTone;
  direction?: StatsMetricDirection;
  /** 目标达成百分比（0~100）；省略时不渲染进度条 */
  goalPct?: number;
  /** 目标进度条左侧说明 */
  goalLabel?: string;
  /** 对比周期说明；省略时使用 data.compareLabel 或当前周期的 compareLabel */
  compareLabel?: string;
  /** 趋势微图数值序列（自动绘制平滑曲线）或自定义 SVG path */
  sparkline?: readonly number[] | string;
  /** 卡片右上角自定义图标 */
  icon?: ReactNode;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface StatsOverviewData {
  metrics: readonly StatsOverviewItem[];
  /** 统一的周期对比说明；单条指标未指定 compareLabel 时回退至此 */
  compareLabel?: string;
}

/** 组件内部生成的全部文案 */
export interface StatsOverviewBlockLabels extends DataStateLabels {
  defaultTitle: string;
  periodGroup: string;
  defaultCompare: string;
}

export interface StatsOverviewBlockBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 区块主标题 */
  title?: ReactNode;
  /** 区块副标题说明 */
  description?: ReactNode;
  /** 统计周期选项，提供时渲染周期切换组 */
  periods?: readonly StatsPeriodOption[];
  /** 受控的当前周期 */
  period?: string;
  /** 非受控的初始周期 */
  defaultPeriod?: string;
  /** 切换周期时的回调 */
  onPeriodChange?: (period: string) => void;
  /** 视觉呈现变体 */
  variant?: StatsOverviewVariant;
  /** 桌面端网格列数 */
  columns?: StatsOverviewColumns;
  /** 是否启用紧凑密度并隐藏底部目标进度区 */
  compact?: boolean;
  /** 覆盖主指标数值的格式化展示 */
  formatValue?: (value: number, item: StatsOverviewItem) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<StatsOverviewBlockLabels>;
  /** 点击指标卡片时触发；未提供时卡片不可点击 */
  onMetricSelect?: (item: StatsOverviewItem) => void;
}

export type StatsOverviewBlockProps<TSource = StatsOverviewData> = StatsOverviewBlockBaseProps &
  DataSourceProps<StatsOverviewData, TSource>;
