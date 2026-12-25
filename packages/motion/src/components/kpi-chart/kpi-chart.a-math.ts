import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  KpiChartLabels,
  KpiChartProps,
  KpiDeltaSentiment,
  KpiSeries,
} from "./kpi-chart.types.js";

export const KPI_CHART_PALETTE = ["#4fb0fe", "#ee3e9e", "#a651f0", "#13b3a0", "#a3a3a3"] as const;

export const DEFAULT_KPI_CHART_LABELS: KpiChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无指标趋势数据",
  defaultTitle: "指标趋势",
  plotAria: (title) => `${title}折线图，使用左右方向键查看各时间点明细`,
};

const NICE_STEPS = [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10] as const;

function trimZero(raw: string): string {
  return raw.endsWith(".0") ? raw.slice(0, -2) : raw;
}

export function formatCompactNumber(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${sign}${trimZero((abs / 1_000_000_000).toFixed(1))}B`;
  if (abs >= 1_000_000) return `${sign}${trimZero((abs / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `${sign}${trimZero((abs / 1_000).toFixed(1))}k`;
  return Number.isInteger(n) ? String(n) : `${sign}${trimZero(abs.toFixed(1))}`;
}

export function formatDeltaValue(delta: number, format: (n: number) => string): string {
  if (!Number.isFinite(delta) || delta === 0) return format(0);
  const absText = format(Math.abs(delta));
  return delta > 0 ? `+${absText}` : `-${absText}`;
}

export function resolveDeltaSentiment(delta: number, lowerIsBetter: boolean): KpiDeltaSentiment {
  if (!Number.isFinite(delta) || delta === 0) return "neutral";
  const isGood = lowerIsBetter ? delta < 0 : delta > 0;
  return isGood ? "positive" : "negative";
}

export function getSeriesColor(series: KpiSeries, index: number): string {
  return series.color ?? KPI_CHART_PALETTE[index % KPI_CHART_PALETTE.length]!;
}

export function computeNiceMax(series: readonly KpiSeries[]): number {
  let rawMax = 0;
  for (const item of series) {
    for (const val of item.values) {
      if (Number.isFinite(val) && val > rawMax) rawMax = val;
    }
  }
  if (rawMax <= 0) return 2;
  const magnitude = 10 ** Math.floor(Math.log10(rawMax));
  const normalized = rawMax / magnitude;
  const step = NICE_STEPS.find((candidate) => candidate >= normalized) ?? 10;
  return step * magnitude;
}

export function getIndexXPercent(index: number, count: number): number {
  if (count <= 1) return 50;
  return (index / (count - 1)) * 100;
}

export interface KpiSeriesPath {
  id: string;
  label: string;
  color: string;
  d: string;
}

export function buildSeriesPaths(
  series: readonly KpiSeries[],
  count: number,
  yMax: number,
): KpiSeriesPath[] {
  if (count <= 0 || yMax <= 0) return [];
  return series.map((item, sIdx) => {
    const parts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const raw = item.values[i];
      const val = typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
      const clamped = Math.max(0, Math.min(yMax, val));
      const x = getIndexXPercent(i, count);
      const y = 100 - (clamped / yMax) * 100;
      parts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
    }
    return {
      id: item.id ?? `${item.label}-${sIdx}`,
      label: item.label,
      color: getSeriesColor(item, sIdx),
      d: parts.join(" "),
    };
  });
}

export function resolveIndexFromPointer(
  clientX: number,
  rect: { left: number; width: number },
  count: number,
): number | null {
  if (count <= 0) return null;
  if (count === 1 || rect.width <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  return Math.round(ratio * (count - 1));
}

export function normalizeIndex(index: number | null | undefined, count: number): number | null {
  if (index === null || index === undefined || count <= 0 || !Number.isFinite(index)) return null;
  return Math.max(0, Math.min(count - 1, Math.trunc(index)));
}

export function resolveNextKeyIndex(
  key: string,
  current: number | null,
  count: number,
): number | null | undefined {
  if (count <= 0) return undefined;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(count - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? count - 1 : Math.max(0, current - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "Escape") return null;
  return undefined;
}

export interface KpiActiveRow {
  id: string;
  label: string;
  color: string;
  value: number;
  yPct: number;
}

export function buildActiveRows(
  series: readonly KpiSeries[],
  index: number,
  yMax: number,
): KpiActiveRow[] {
  const rows = series.map((item, sIdx) => {
    const raw = item.values[index];
    const value = typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
    const clamped = Math.max(0, Math.min(yMax, value));
    return {
      id: item.id ?? `${item.label}-${sIdx}`,
      label: item.label,
      color: getSeriesColor(item, sIdx),
      value,
      yPct: 100 - (clamped / yMax) * 100,
    };
  });
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted，已复制数组
  return [...rows].sort((a, b) => b.value - a.value);
}

export function stripKpiChartProps<TSource>(props: KpiChartProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    format: _f,
    deltaFormat: _df,
    lowerIsBetter: _lb,
    activeIndex: _ai,
    defaultIndex: _di,
    onActiveIndexChange: _oa,
    surface: _sf,
    labels: _l,
    className: _c,
    ...rest
  } = props;
  return rest;
}
