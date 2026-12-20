import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type StatCardSurface = "clean" | "classic";

export type StatCardLayout = "stacked" | "inline";

export type ChangeSentiment = "positive" | "negative" | "neutral";

export interface StatSparklinePoint {
  label: string;
  value: number;
}

export interface StatSparklineProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly StatSparklinePoint[];
  variant?: "area" | "bar";
  color?: string;
  formatValue?: (value: number) => string;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  ariaLabel?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface StatCardData {
  value: number | string;
  change?: number;
  changeLabel?: string;
  series?: readonly StatSparklinePoint[];
}

/** 组件内部生成的全部文案 */
export interface StatCardLabels extends DataStateLabels {
  /** 内置迷你趋势图的默认无障碍名称 */
  sparkline: string;
}

export interface StatCardBaseProps
  extends Omit<ComponentProps<"article">, "onClick" | "title" | "children">, DataStatusProps {
  /** 指标标题，在加载、空、错误态下保持可见 */
  label: ReactNode;
  /** 覆盖数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖涨跌幅格式化 */
  formatChange?: (change: number) => string;
  /** 是否越低越优（如延迟、错误率） */
  lowerIsBetter?: boolean;
  /** 标题前置图标 */
  icon?: ReactNode;
  /** 自定义趋势图插槽；省略且 data.series 有值时自动渲染 StatSparkline */
  chart?: ReactNode;
  /** 内置 StatSparkline 的图表类型 */
  sparklineVariant?: "area" | "bar";
  /** 内置 StatSparkline 的主题色 */
  sparklineColor?: string;
  /** 内容区排版布局 */
  layout?: StatCardLayout;
  /** 卡片底部补充区 */
  footer?: ReactNode;
  /** 卡片外链地址（仅允许相对路径与 http/https 协议） */
  href?: string;
  /** 点击卡片时触发，回调当前数据模型；未提供且无 href 时不渲染点击层 */
  onClick?: (data: StatCardData) => void;
  /** 标题栏右侧动作插槽 */
  action?: ReactNode;
  /** 选中高亮状态 */
  selected?: boolean;
  /** 视觉表面 */
  surface?: StatCardSurface;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<StatCardLabels>;
}

export type StatCardProps<TSource = StatCardData> = StatCardBaseProps &
  DataSourceProps<StatCardData, TSource>;
