/**
 * ChangeSummary 的类型定义：一组「相较上次」的指标变化，含趋势、好坏语义与迷你走势。
 */
import type { ComponentProps, ReactNode } from "react";

/** 指标相对上一周期的方向 */
export type ChangeSummaryDirection = "up" | "down" | "flat";

/** 指标变化的好坏语义，决定趋势着色（按好坏而非方向着色） */
export type ChangeSummaryIntent = "positive" | "negative" | "neutral";

/** 该指标哪个方向算「好」：如活跃用户上升为好（up）、延迟下降为好（down） */
export type ChangeSummaryGoodWhen = "up" | "down";

/** 单个指标行 */
export interface ChangeSummaryMetric {
  /** 稳定标识 */
  id: string;
  /** 指标名称 */
  label: string;
  /**
   * 当前周期值。数值时自动做 tween 滚动动画、按 format/unit 格式化，
   * 并与 previousValue 一起推导变化百分比与方向；ReactNode 时原样渲染。
   */
  value: ReactNode;
  /** 上一周期基期值（数值）；提供后 hover 行显示「上期为 …」并自动推导趋势 */
  previousValue?: number;
  /** 单位后缀，例如 "%"、"ms"；仅对数值 value 生效 */
  unit?: string;
  /** 自定义格式化（数值 value），缺省为紧凑千分位 */
  format?: (value: number) => string;
  /** 该指标哪个方向算好；与推导出的方向共同决定红绿着色 */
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

export interface ChangeSummaryProps extends Omit<ComponentProps<"section">, "title"> {
  /** 标题，默认「自上次查看以来」 */
  title?: ReactNode;
  /** 标题右侧的时间范围小字，例如「近 7 天」 */
  period?: ReactNode;
  /** 指标行 */
  metrics: ChangeSummaryMetric[];
  /** 卡片底部说明 */
  footer?: ReactNode;
  /** 紧凑密度，默认 default */
  density?: "default" | "compact";
  /** 点击某个指标行时触发；提供后整行变为可聚焦按钮 */
  onMetricSelect?: (metric: ChangeSummaryMetric) => void;
}
