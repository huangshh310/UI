/**
 * LatencyRange 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export interface LatencyPoint {
  /** 唯一时段标签，也用于实时更新时追踪所选数据。 */
  label: string;
  /** 响应延迟中位数，单位为毫秒。 */
  p50: number;
  /** 第 95 百分位响应延迟，单位为毫秒。 */
  p95: number;
  runs?: number;
}

export interface LatencyRangeProps extends Omit<ComponentProps<"div">, "children"> {
  /** 从旧到新排列，最后一个有效时段作为当前读数。 */
  points: readonly LatencyPoint[];
  /** p95 目标上限，单位为毫秒。 */
  target: number;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatMs?: (ms: number) => string;
}
