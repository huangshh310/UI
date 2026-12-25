import type { TrendChartLabels, TrendSeries } from "./trend-chart.types.js";

export const PLOT_TOP = 5;
export const PLOT_BOTTOM = 95;

export const DEFAULT_TREND_CHART_LABELS: TrendChartLabels = {
  loading: "正在加载趋势数据",
  empty: "暂无趋势数据",
  error: "趋势数据加载失败",
  retry: "重试",
  chartAria: "趋势图",
  sparklineAria: "迷你趋势图",
  noValue: "—",
};

const TREND_SERIES_COLORS = [
  "var(--ui-palette-blue, #0190fe)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-green)",
] as const;

export interface TrendDomain {
  min: number;
  max: number;
  ticks: readonly [number, number, number];
}

export interface TrendCoord {
  index: number;
  x: number;
  y: number;
  value: number;
}

export interface TrendSegment {
  path: string;
  coords: TrendCoord[];
}

export interface TrendBarSlot {
  seriesIndex: number;
  color: string;
  previous: boolean;
  value: number | null;
  heightPct: number;
}

export interface TrendBarGroup {
  index: number;
  bars: TrendBarSlot[];
}

export function clampNum(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function defaultTrendFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function resolveSeriesColor(series: TrendSeries, index: number): string {
  if (series.color) return series.color;
  if (series.previous) return "var(--ui-muted-foreground)";
  return TREND_SERIES_COLORS[index % TREND_SERIES_COLORS.length] ?? TREND_SERIES_COLORS[0];
}

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;

function niceCeil(value: number): number {
  if (value <= 0) return 0;
  const mag = 10 ** Math.floor(Math.log10(value));
  const norm = value / mag;
  const step = NICE_STEPS.find((s) => norm <= s) ?? 10;
  return step * mag;
}

function collectFiniteValues(series: readonly TrendSeries[]): number[] {
  const vals: number[] = [];
  for (const s of series) {
    for (const v of s.values) {
      if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
    }
  }
  return vals;
}

export function computeTrendDomain(
  series: readonly TrendSeries[],
  zero: boolean,
  isBar: boolean,
): TrendDomain {
  const vals = collectFiniteValues(series);
  if (vals.length === 0) return { min: 0, max: 1, ticks: [1, 0.5, 0] };
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  if (zero || isBar) {
    const min = minVal < 0 ? -niceCeil(Math.abs(minVal)) : 0;
    const rawMax = maxVal > 0 ? niceCeil(maxVal) : 0;
    const max = rawMax === min ? min + 1 : rawMax;
    return { min, max, ticks: [max, (max + min) / 2, min] };
  }
  const span = maxVal - minVal;
  const pad = span > 0 ? span * 0.14 : Math.max(Math.abs(maxVal) * 0.1, 1);
  const min = minVal - pad;
  const max = maxVal + pad;
  return { min, max, ticks: [max, (max + min) / 2, min] };
}

export function pointX(index: number, count: number): number {
  return count <= 1 ? 50 : (index / (count - 1)) * 100;
}

export function pointY(value: number, domain: TrendDomain): number {
  const span = domain.max - domain.min;
  if (span <= 0) return (PLOT_TOP + PLOT_BOTTOM) / 2;
  const ratio = (value - domain.min) / span;
  return PLOT_BOTTOM - ratio * (PLOT_BOTTOM - PLOT_TOP);
}

export function activeXPercent(index: number, count: number, isBar: boolean): number {
  if (count <= 0) return 0;
  if (isBar) return ((index + 0.5) / count) * 100;
  return pointX(index, count);
}

function segmentToPath(coords: readonly TrendCoord[]): string {
  if (coords.length < 2) return "";
  return coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(2)},${c.y.toFixed(2)}`)
    .join(" ");
}

export function buildLineSegments(
  values: readonly (number | null)[],
  count: number,
  domain: TrendDomain,
): TrendSegment[] {
  const segments: TrendSegment[] = [];
  let current: TrendCoord[] = [];
  for (let i = 0; i < count; i += 1) {
    const val = values[i];
    if (typeof val === "number" && Number.isFinite(val)) {
      current.push({ index: i, x: pointX(i, count), y: pointY(val, domain), value: val });
    } else if (current.length > 0) {
      segments.push({ path: segmentToPath(current), coords: current });
      current = [];
    }
  }
  if (current.length > 0) segments.push({ path: segmentToPath(current), coords: current });
  return segments;
}

export function buildAreaPaths(segments: readonly TrendSegment[], baselineY = 100): string[] {
  const base = clampNum(baselineY, PLOT_TOP, 100).toFixed(2);
  const paths: string[] = [];
  for (const seg of segments) {
    if (seg.coords.length < 2) continue;
    const first = seg.coords[0];
    const last = seg.coords[seg.coords.length - 1];
    if (!first || !last) continue;
    paths.push(`${seg.path} L${last.x.toFixed(2)},${base} L${first.x.toFixed(2)},${base} Z`);
  }
  return paths;
}

export function buildBarGroups(
  series: readonly TrendSeries[],
  count: number,
  domain: TrendDomain,
): TrendBarGroup[] {
  const ordered = series.map((item, seriesIndex) => ({ item, seriesIndex }));
  const grouped = [
    ...ordered.filter((entry) => entry.item.previous),
    ...ordered.filter((entry) => !entry.item.previous),
  ];
  const span = Math.max(1e-6, domain.max - Math.min(0, domain.min));
  return Array.from({ length: count }, (_, idx) => ({
    index: idx,
    bars: grouped.map(({ item, seriesIndex }) => {
      const raw = item.values[idx];
      const valid = typeof raw === "number" && Number.isFinite(raw);
      const pct = valid ? clampNum((Math.max(0, raw) / span) * 100, 2, 100) : 0;
      return {
        seriesIndex,
        color: resolveSeriesColor(item, seriesIndex),
        previous: Boolean(item.previous),
        value: valid ? raw : null,
        heightPct: pct,
      };
    }),
  }));
}

export function pickXTicks(labels: readonly string[]): { index: number; label: string }[] {
  const len = labels.length;
  if (len === 0) return [];
  if (len === 1) return [{ index: 0, label: labels[0] ?? "" }];
  if (len === 2) {
    return [
      { index: 0, label: labels[0] ?? "" },
      { index: 1, label: labels[1] ?? "" },
    ];
  }
  const mid = Math.floor((len - 1) / 2);
  return [
    { index: 0, label: labels[0] ?? "" },
    { index: mid, label: labels[mid] ?? "" },
    { index: len - 1, label: labels[len - 1] ?? "" },
  ];
}

export function resolvePointerIndex(
  clientX: number,
  rect: DOMRect,
  count: number,
  isBar: boolean,
): number {
  if (count <= 1) return 0;
  const ratio = clampNum((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
  if (isBar) return Math.min(count - 1, Math.floor(ratio * count));
  return Math.round(ratio * (count - 1));
}

export function resolveKeyIndex(
  key: string,
  current: number | null,
  count: number,
): number | null | undefined {
  if (key === "Escape") return null;
  if (count <= 0) return undefined;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(count - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? count - 1 : Math.max(0, current - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
}
