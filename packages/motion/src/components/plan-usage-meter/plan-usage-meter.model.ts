import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  PlanUsageCategory,
  PlanUsageDay,
  PlanUsageMeterLabels,
  PlanUsageMeterSurface,
  PlanUsageState,
} from "./plan-usage-meter.types.js";

const CLEAN_SHADES = [
  "var(--ui-trail)",
  "color-mix(in srgb, var(--ui-trail) 70%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 46%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 26%, var(--ui-card))",
];

const CLASSIC_SHADES = [
  "var(--ui-trail)",
  "color-mix(in srgb, var(--ui-trail) 68%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 44%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-foreground) 34%, var(--ui-card))",
];

export const DEFAULT_PLAN_USAGE_LABELS: PlanUsageMeterLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无用量数据",
  periodGroup: "统计周期",
  refresh: "刷新用量",
  dailyTrend: "每日趋势",
  dailyAverage: (value) => `日均 ${value} / 天`,
  dayValue: (label, value, unit) => `${label} ${value} ${unit}`,
  dayNoData: (label) => `${label} 尚无数据`,
  remaining: (value, unit) => `剩余 ${value} ${unit}`,
  limitReached: "已达上限",
  nearLimit: "接近上限",
  unlimited: "∞",
  upgrade: "升级套餐",
  topUp: "补充额度",
  resetToday: "今日重置",
  resetIn: (days) => `${days} 天后重置`,
  resetDate: (date) => `重置日期：${date.getMonth() + 1} 月 ${date.getDate()} 日`,
};

/** 各部件共享的展示配置：文案、数值格式、单位与动效偏好 */
export interface MeterView {
  labels: PlanUsageMeterLabels;
  format: (value: number, decimals: number) => string;
  unit: string;
  warnAt: number;
  surface: PlanUsageMeterSurface;
  reducedMotion: boolean;
}

export interface NormalizedUsageCategory {
  key: string;
  source: PlanUsageCategory;
  label: string;
  value: number;
  shareOfUsed: number;
  shareOfTotal: number;
  color: string;
}

/** 默认数值格式：千分位分组，服务端与客户端输出一致 */
export function formatMeterInt(value: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function computeUsageState(ratio: number, warnAt: number): PlanUsageState {
  if (ratio >= 1) return "limit";
  if (ratio >= warnAt) return "warn";
  return "ok";
}

export function defaultPalette(surface: PlanUsageMeterSurface): readonly string[] {
  return surface === "classic" ? CLASSIC_SHADES : CLEAN_SHADES;
}

export function normalizeUsageCategories(
  categories: readonly PlanUsageCategory[],
  total: number,
  palette: readonly string[],
): { items: NormalizedUsageCategory[]; usedSum: number; pct: number } {
  const positive = categories.filter((category) => category.value > 0);
  const usedSum = positive.reduce((acc, category) => acc + category.value, 0);
  const safeTotal = Math.max(1, total);
  const items = positive.map((category, idx) => ({
    key: category.id ?? category.label,
    source: category,
    label: category.label,
    value: category.value,
    shareOfUsed: usedSum > 0 ? Math.round((category.value / usedSum) * 100) : 0,
    shareOfTotal: Math.min(100, (category.value / safeTotal) * 100),
    color: category.color ?? palette[idx % palette.length] ?? "var(--ui-trail)",
  }));
  return { items, usedSum, pct: Math.min(100, Math.round((usedSum / safeTotal) * 100)) };
}

export function computeDailyAverage(daily: readonly PlanUsageDay[] | undefined): number {
  if (!daily) return 0;
  const valid = daily.filter((d): d is { label: string; value: number } => d.value !== null);
  if (valid.length === 0) return 0;
  return Math.round(valid.reduce((acc, d) => acc + d.value, 0) / valid.length);
}

export function formatResetLabel(
  resetAt: Date | string | number | undefined,
  labels: Pick<PlanUsageMeterLabels, "resetToday" | "resetIn" | "resetDate">,
): { short: string; full: string } | null {
  if (resetAt === undefined) return null;
  const date = resetAt instanceof Date ? resetAt : new Date(resetAt);
  if (Number.isNaN(date.getTime())) return null;
  const diffDays = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000));
  return {
    short: diffDays === 0 ? labels.resetToday : labels.resetIn(diffDays),
    full: labels.resetDate(date),
  };
}
