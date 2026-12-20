/**
 * ChangeSummary 的默认文案、数值格式化与趋势推导。
 */
import type { ReactNode } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  ChangeSummaryDirection,
  ChangeSummaryIntent,
  ChangeSummaryItem,
  ChangeSummaryLabels,
} from "./change-summary.types.js";

export const DEFAULT_CHANGE_SUMMARY_LABELS: ChangeSummaryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无指标变化",
  title: "自上次查看以来",
  baseline: (value) => `上期为 ${value}`,
};

export type ChangeSummaryFormat = (value: number, item: ChangeSummaryItem) => string;

/** 默认紧凑格式：万以上用紧凑记数，按运行环境地区分组 */
export const formatCompact: ChangeSummaryFormat = (value) =>
  new Intl.NumberFormat(undefined, {
    notation: Math.abs(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 10000 ? 1 : Number.isInteger(value) ? 0 : 1,
  }).format(value);

/** 默认基期格式：全精度千分位，hover 时让用户读到确切数字 */
export const formatPrecise: ChangeSummaryFormat = (value) =>
  new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);

const withUnit = (item: ChangeSummaryItem, text: string) =>
  item.unit ? `${text}${item.unit}` : text;

/** 单项 format 优先，其次组件级 formatValue，最后默认格式 */
export const formatItemValue = (
  item: ChangeSummaryItem,
  value: number,
  formatValue: ChangeSummaryFormat | undefined,
  fallback: ChangeSummaryFormat,
): string => {
  if (item.format) return withUnit(item, item.format(value));
  return withUnit(item, (formatValue ?? fallback)(value, item));
};

export const isNumericValue = (value: ReactNode): value is number =>
  typeof value === "number" && Number.isFinite(value);

export interface TrendInfo {
  direction: ChangeSummaryDirection;
  intent: ChangeSummaryIntent;
  percentText?: string;
  baseline?: number;
}

/** 由前后值推导方向与百分比文本；基期为 0 时只分涨跌 */
const deriveShift = (
  value: number,
  previous: number,
): { direction: ChangeSummaryDirection; percentText?: string } => {
  if (previous === 0) return { direction: value === 0 ? "flat" : "up" };
  const ratio = (value - previous) / Math.abs(previous);
  return {
    direction: Math.abs(ratio) < 0.0005 ? "flat" : ratio > 0 ? "up" : "down",
    percentText: `${ratio >= 0 ? "+" : "−"}${(Math.abs(ratio) * 100).toFixed(1).replace(/\.0$/, "")}%`,
  };
};

/** 按涨跌方向与用户声明的好坏方向推导着色意图 */
const deriveIntent = (
  item: ChangeSummaryItem,
  direction: ChangeSummaryDirection,
): ChangeSummaryIntent => {
  if (item.intent) return item.intent;
  if (direction === "flat" || !item.goodWhen) return "neutral";
  return direction === item.goodWhen ? "positive" : "negative";
};

/** 由 value/previousValue 推导方向、好坏与百分比；显式字段优先 */
export const deriveTrend = (item: ChangeSummaryItem): TrendInfo => {
  const value = isNumericValue(item.value) ? item.value : undefined;
  const previous = item.previousValue;
  const shift =
    value !== undefined && previous !== undefined
      ? deriveShift(value, previous)
      : { direction: "flat" as const, percentText: undefined };
  const direction = item.direction ?? shift.direction;
  return {
    direction,
    intent: deriveIntent(item, direction),
    percentText: item.change ?? shift.percentText,
    baseline: previous,
  };
};
