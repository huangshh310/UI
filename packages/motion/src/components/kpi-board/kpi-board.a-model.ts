import type {
  KpiBoardLabels,
  KpiBoardOverviewData,
  KpiBoardOverviewSeries,
  KpiBoardPoint,
  KpiValueFormat,
} from "./kpi-board.types.js";

export const DEFAULT_KPI_BOARD_LABELS: KpiBoardLabels = {
  loading: "正在加载经营指标看板…",
  empty: "暂无经营指标数据",
  error: "经营指标加载失败",
  retry: "重试",
  regionLabel: "核心经营指标看板",
  dateRangeLabel: "统计周期",
  segmentFilterLabel: "细分维度",
  deltaUpSr: "上升",
  deltaDownSr: "下降",
  sparklineAriaLabel: (metricLabel) => `${metricLabel}趋势图，使用左右方向键查看逐日数值`,
};

export const defaultFormatKpiMoney = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  const fractionDigits = Math.abs(safe) >= 10000 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safe);
};

export const formatKpiNumber = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return Math.round(safe).toLocaleString("en-US");
};

export const formatKpiMetric = (
  value: number,
  format: KpiValueFormat | undefined,
  formatMoney: (v: number) => string,
  custom?: (v: number) => string,
): string => {
  if (custom) return custom(value);
  if (format === "money") return formatMoney(value);
  return formatKpiNumber(value);
};

export const sumKpiPoints = (points: readonly KpiBoardPoint[]): number => {
  let total = 0;
  for (const pt of points) {
    if (typeof pt.value === "number" && Number.isFinite(pt.value)) total += pt.value;
  }
  return total;
};

export interface KpiDeltaSummary {
  percent: number;
  direction: "up" | "down";
  good: boolean;
  formatted: string;
}

export const computeKpiDelta = (
  current: number,
  previous: number,
  lowerIsBetter = false,
): KpiDeltaSummary | null => {
  if (!Number.isFinite(previous) || previous <= 0) return null;
  const rawPct = ((current - previous) / previous) * 100;
  if (!Number.isFinite(rawPct)) return null;
  const direction: "up" | "down" = rawPct >= 0 ? "up" : "down";
  const good = lowerIsBetter ? rawPct <= 0 : rawPct >= 0;
  const abs = Math.abs(rawPct);
  const formatted = `${abs >= 10 ? abs.toFixed(1).replace(/\.0$/, "") : abs.toFixed(1)}%`;
  return { percent: rawPct, direction, good, formatted };
};

export const formatFocusMetric = (value: number, unit: string, unitOne?: string): string => {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const resolvedUnit = rounded === 1 ? (unitOne ?? unit.replace(/s$/, "")) : unit;
  return `${rounded.toLocaleString("en-US")} ${resolvedUnit}`;
};

export interface PlotCoord {
  x: number;
  y: number;
  value: number;
  label: string;
}

export interface BuiltSeriesPaths {
  line: string;
  area: string;
  coords: (PlotCoord | null)[];
}

export const computeSeriesBounds = (groups: readonly (readonly KpiBoardPoint[])[]) => {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const pts of groups) {
    for (const pt of pts) {
      if (typeof pt.value !== "number" || !Number.isFinite(pt.value)) continue;
      if (pt.value < min) min = pt.value;
      if (pt.value > max) max = pt.value;
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1 };
  const pad = Math.max(1e-3, (max - min) * 0.14);
  return { min: Math.max(0, min - pad), max: max + pad };
};

export const buildSegmentedPaths = (
  points: readonly KpiBoardPoint[],
  width: number,
  height: number,
  min: number,
  max: number,
): BuiltSeriesPaths => {
  const span = Math.max(1e-6, max - min);
  const count = points.length;
  const coords: (PlotCoord | null)[] = points.map((pt, idx) => {
    if (typeof pt.value !== "number" || !Number.isFinite(pt.value)) return null;
    const x = count <= 1 ? width / 2 : (idx / (count - 1)) * width;
    const y = 4 + (1 - (pt.value - min) / span) * (height - 8);
    return { x, y, value: pt.value, label: pt.label };
  });

  const lineParts: string[] = [];
  const areaParts: string[] = [];
  let seg: PlotCoord[] = [];

  const flush = () => {
    if (seg.length === 0) return;
    const d = seg
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");
    lineParts.push(d);
    if (seg.length >= 2) {
      const first = seg[0];
      const last = seg[seg.length - 1];
      if (first && last) {
        areaParts.push(`${d} L${last.x.toFixed(1)},${height} L${first.x.toFixed(1)},${height} Z`);
      }
    }
    seg = [];
  };

  for (const c of coords) {
    if (c) seg.push(c);
    else flush();
  }
  flush();

  return { line: lineParts.join(" "), area: areaParts.join(" "), coords };
};

export const resolveOverviewSeries = (
  overview: KpiBoardOverviewData,
  segmentId: string | undefined,
): KpiBoardOverviewSeries => {
  if (overview.segments && segmentId && Object.hasOwn(overview.segments, segmentId)) {
    const matched = overview.segments[segmentId];
    if (matched) return matched;
  }
  if (overview.segments) {
    const firstKey = Object.keys(overview.segments)[0];
    const fallback = firstKey ? overview.segments[firstKey] : undefined;
    if (fallback) return fallback;
  }
  return overview.series ?? { current: [], previous: [] };
};

export const nextKpiMenuIndex = (key: string, current: number, total: number): number | null => {
  if (total <= 0) return null;
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

export const nextKpiScrubIndex = (
  key: string,
  current: number | null,
  total: number,
): number | null | undefined => {
  if (total <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(total - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? total - 1 : Math.max(0, current - 1);
  return undefined;
};
