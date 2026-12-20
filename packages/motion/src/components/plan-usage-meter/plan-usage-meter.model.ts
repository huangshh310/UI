import type {
  PlanUsageCategory,
  PlanUsageDay,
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

export interface NormalizedUsageCategory {
  label: string;
  value: number;
  shareOfUsed: number;
  shareOfTotal: number;
  color: string;
}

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

export function normalizeUsageCategories(
  used: readonly PlanUsageCategory[],
  total: number,
  surface: PlanUsageMeterSurface,
): { items: NormalizedUsageCategory[]; usedSum: number; pct: number } {
  const palette = surface === "classic" ? CLASSIC_SHADES : CLEAN_SHADES;
  const positive = used.filter((u) => u.value > 0);
  const usedSum = positive.reduce((acc, u) => acc + u.value, 0);
  const safeTotal = Math.max(1, total);
  const items: NormalizedUsageCategory[] = positive.map((item, idx) => ({
    label: item.label,
    value: item.value,
    shareOfUsed: usedSum > 0 ? Math.round((item.value / usedSum) * 100) : 0,
    shareOfTotal: Math.min(100, (item.value / safeTotal) * 100),
    color: item.color ?? palette[idx % palette.length]!,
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
  resetAt?: Date | string | number,
): { short: string; full: string } | null {
  if (resetAt === undefined) return null;
  const date = resetAt instanceof Date ? resetAt : new Date(resetAt);
  if (Number.isNaN(date.getTime())) return null;
  const diffDays = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000));
  const short = diffDays === 0 ? "今日重置" : `${diffDays} 天后重置`;
  const full = `重置日期：${date.getMonth() + 1} 月 ${date.getDate()} 日`;
  return { short, full };
}
