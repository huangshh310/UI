/**
 * LatencyRange 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 一个时段的延迟读数：组件数据模型的列表条目 */
export interface LatencyRangeItem {
  /** 唯一时段标签，也用于实时更新时追踪所选数据。 */
  label: string;
  /** 响应延迟中位数，单位为毫秒。 */
  p50: number;
  /** 第 95 百分位响应延迟，单位为毫秒。 */
  p95: number;
  /** 该时段的运行次数，提供时在详情提示中展示。 */
  runs?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface LatencyRangeLabels extends DataStateLabels {
  /** 当前读数徽标前缀 */
  current: string;
  /** 最新时段 p95 超过目标时的状态句 */
  overTarget: string;
  /** 最新时段 p95 未超过目标时的状态句 */
  stable: string;
  /** 详情提示中的运行次数 */
  runs: (runs: number) => string;
  /** 图表滑块的无障碍名称 */
  chart: (title: string, count: number, target: string) => string;
  /** 标题栏行动按钮文字 */
  action: string;
}

export interface LatencyRangeBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** p95 目标上限，单位为毫秒。 */
  target: number;
  /** 卡片标题，同时作为图表无障碍名称的前缀。 */
  title?: string;
  /** 标题左侧图标。 */
  icon?: ReactNode;
  /** 提供时标题栏渲染行动按钮（如打开详细记录），点击时调用。 */
  onAction?: () => void;
  /** 覆盖毫秒数值的展示格式。 */
  formatValue?: (ms: number) => string;
  /** 覆盖组件内部文案。 */
  labels?: Partial<LatencyRangeLabels>;
}

/** data 从旧到新排列，最后一个有效时段作为当前读数；可经 adapter 从自有接口数据转换。 */
export type LatencyRangeProps<TSource = LatencyRangeItem[]> = LatencyRangeBaseProps &
  DataSourceProps<LatencyRangeItem[], TSource>;
