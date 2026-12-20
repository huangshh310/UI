/**
 * ChangeSummary 的类型定义：一组「相较上次」的指标变化，含趋势、好坏语义与迷你走势。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 指标相对上一周期的方向 */
export type ChangeSummaryDirection = "up" | "down" | "flat";

/** 指标变化的好坏语义，决定趋势着色（按好坏而非方向着色） */
export type ChangeSummaryIntent = "positive" | "negative" | "neutral";

/** 该指标哪个方向算「好」：如活跃用户上升为好（up）、延迟下降为好（down） */
export type ChangeSummaryGoodWhen = "up" | "down";

/** 密度：compact 收紧行高 */
export type ChangeSummaryDensity = "default" | "compact";

/** 单个指标行：组件数据模型的列表条目 */
export interface ChangeSummaryItem {
  /** 稳定标识 */
  id: string;
  /** 指标名称 */
  label: string;
  /**
   * 当前周期值。数值时自动做 tween 滚动动画、按 format/unit 格式化，
   * 并与 previousValue 一起推导变化百分比与方向；ReactNode 时原样渲染。
   */
  value: ReactNode;
  /** 上一周期基期值（数值）；提供后 hover 行显示基期值并自动推导趋势 */
  previousValue?: number;
  /** 单位后缀，例如 "%"、"ms"；仅对数值 value 生效 */
  unit?: string;
  /** 该指标专用的格式化（数值 value）；优先于组件级 formatValue */
  format?: (value: number) => string;
  /** 该指标哪个方向算好；与推导出的方向共同决定着色 */
  goodWhen?: ChangeSummaryGoodWhen;
  /** 显式变化文案，例如 "+12.4%"；提供时优先于自动推导的百分比 */
  change?: string;
  /** 显式变化方向；提供时优先于自动推导 */
  direction?: ChangeSummaryDirection;
  /** 显式好坏语义；提供时优先于 goodWhen 推导 */
  intent?: ChangeSummaryIntent;
  /** 补充说明，例如「较上周」 */
  detail?: string;
  /** 迷你走势数据；缺省时不渲染走势 */
  sparkline?: number[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ChangeSummaryLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 基期值提示，value 为已格式化的基期值 */
  baseline: (value: string) => string;
}

export interface ChangeSummaryBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 标题，默认取 labels.title */
  title?: ReactNode;
  /** 标题右侧的时间范围小字，例如「近 7 天」 */
  period?: ReactNode;
  /** 卡片底部说明 */
  footer?: ReactNode;
  /** 密度，默认 default */
  density?: ChangeSummaryDensity;
  /** 覆盖数值与基期值格式化；单项 format 优先 */
  formatValue?: (value: number, item: ChangeSummaryItem) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ChangeSummaryLabels>;
  /** 点击某个指标行时触发；提供后整行变为可聚焦按钮 */
  onMetricSelect?: (item: ChangeSummaryItem) => void;
}

export type ChangeSummaryProps<TSource = ChangeSummaryItem[]> = ChangeSummaryBaseProps &
  DataSourceProps<ChangeSummaryItem[], TSource>;
