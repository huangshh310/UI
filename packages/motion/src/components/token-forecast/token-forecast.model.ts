import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ForecastEvent, ForecastPoint, TokenForecastLabels } from "./token-forecast.types.js";

export const DEFAULT_TOKEN_FORECAST_LABELS: TokenForecastLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Token 趋势预测",
  periodGroup: "统计周期",
  used: "本周用量",
  forecast: "年底预测",
  likely: "大概率区间",
  possible: "可能区间",
  sinceEvent: (eventLabel) => `自${eventLabel}`,
};

export function defaultForecastFormat(n: number): string {
  const safe = Math.max(0, n);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 0 : 1)}M`;
  if (safe >= 1000) return `${Math.round(safe / 1000)}k`;
  return String(Math.round(safe));
}

export interface ForecastGeometry {
  nowIdx: number;
  lastEventIdx: number;
  maxY: number;
  yTicks: number[];
  coords: { x: number; y: number; point: ForecastPoint; index: number }[];
  baseHistPath: string;
  baseAreaPath: string;
  accentHistPath: string;
  accentAreaPath: string;
  forecastLinePath: string;
  likelyFanPath: string;
  possibleFanPath: string;
  usedNow: number;
  forecastEnd: number;
  forecastDeltaPct: number;
  sinceLastEventPct: number | null;
  lastEventLabel: string | null;
}

export const CHART_W = 500;
export const CHART_H = 220;
export const PAD_L = 36;
export const PAD_R = 14;
export const PAD_T = 34;
export const PAD_B = 26;

function mapX(idx: number, total: number): number {
  const usable = CHART_W - PAD_L - PAD_R;
  if (total <= 1) return PAD_L;
  return PAD_L + (idx / (total - 1)) * usable;
}

function mapY(val: number, maxY: number): number {
  const usable = CHART_H - PAD_T - PAD_B;
  return PAD_T + (1 - Math.max(0, val) / Math.max(1, maxY)) * usable;
}

function computeScale(points: readonly ForecastPoint[]) {
  let peak = 1;
  for (const p of points) {
    const mid = p.forecast ?? p.value ?? 0;
    const possibleHigh = p.high !== undefined ? mid + (p.high - mid) * 2 : mid;
    peak = Math.max(peak, p.value ?? 0, possibleHigh);
  }
  const target = peak * 1.08;
  const rawStep = target / 5;
  const mag = 10 ** Math.floor(Math.log10(Math.max(1e-6, rawStep)));
  const norm = rawStep / mag;
  const step =
    norm <= 1
      ? mag
      : norm <= 2
        ? mag * 2
        : norm <= 2.5
          ? mag * 2.5
          : norm <= 5
            ? mag * 5
            : mag * 10;
  const steps = Math.max(4, Math.ceil(target / step));
  const maxY = steps * step;
  const yTicks = Array.from({ length: steps + 1 }, (_, i) => Number((i * step).toFixed(4)));
  return { maxY, yTicks };
}

function toLinePath(pts: { x: number; y: number }[]): string {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

function toAreaPath(pts: { x: number; y: number }[], bottomY: number): string {
  if (pts.length < 2) return "";
  const first = pts[0]!;
  const last = pts.at(-1)!;
  return `${toLinePath(pts)} L${last.x.toFixed(1)},${bottomY.toFixed(1)} L${first.x.toFixed(1)},${bottomY.toFixed(1)} Z`;
}

function computeBandBounds(p: ForecastPoint, isOrigin: boolean, multiplier: number) {
  const mid = p.forecast ?? p.value ?? 0;
  if (isOrigin) return { hi: mid, lo: mid };
  const hi = p.high !== undefined ? mid + (p.high - mid) * multiplier : mid;
  const lo = p.low !== undefined ? Math.max(0, mid - (mid - p.low) * multiplier) : mid;
  return { hi, lo };
}

function buildFanPolygon(
  points: readonly ForecastPoint[],
  nowIdx: number,
  maxY: number,
  multiplier: number,
): string {
  if (nowIdx < 0 || nowIdx >= points.length - 1) return "";
  const upper: { x: number; y: number }[] = [];
  const lower: { x: number; y: number }[] = [];

  for (let i = nowIdx; i < points.length; i++) {
    const x = mapX(i, points.length);
    const { hi, lo } = computeBandBounds(points[i]!, i === nowIdx, multiplier);
    upper.push({ x, y: mapY(hi, maxY) });
    lower.push({ x, y: mapY(lo, maxY) });
  }
  const reversed: { x: number; y: number }[] = [];
  for (let i = lower.length - 1; i >= 0; i--) reversed.push(lower[i]!);
  return `${toLinePath([...upper, ...reversed])} Z`;
}

function findNowIndex(points: readonly ForecastPoint[]): number {
  let idx = -1;
  points.forEach((p, i) => {
    if (p.value !== undefined) idx = i;
  });
  return idx;
}

function calcGrowthPct(current: number, base: number): number | null {
  if (base <= 0) return null;
  return Math.round(((current - base) / base) * 100);
}

function readPointVal(points: readonly ForecastPoint[], idx: number): number {
  if (idx < 0 || idx >= points.length) return 0;
  return points[idx]?.value ?? 0;
}

function computeForecastKpis(
  points: readonly ForecastPoint[],
  nowIdx: number,
  lastEvent: ForecastEvent | undefined,
) {
  const usedNow = readPointVal(points, nowIdx);
  const lastPt = points.at(-1);
  const forecastEnd = lastPt?.forecast ?? usedNow;
  const eventBase = lastEvent ? readPointVal(points, lastEvent.at) : 0;
  return {
    usedNow,
    forecastEnd,
    forecastDeltaPct: calcGrowthPct(forecastEnd, usedNow) ?? 0,
    sinceLastEventPct: calcGrowthPct(usedNow, eventBase),
    lastEventLabel: lastEvent ? lastEvent.label : null,
  };
}

export function buildForecastGeometry(
  points: readonly ForecastPoint[],
  events: readonly ForecastEvent[],
): ForecastGeometry {
  const { maxY, yTicks } = computeScale(points);
  const bottomY = CHART_H - PAD_B;
  const nowIdx = findNowIndex(points);
  const lastEvent = events.filter((e) => e.at >= 0 && e.at <= nowIdx).at(-1);
  const lastEventIdx = lastEvent ? lastEvent.at : -1;

  const coords = points.map((point, index) => ({
    x: mapX(index, points.length),
    y: mapY(point.value ?? point.forecast ?? 0, maxY),
    point,
    index,
  }));

  const splitIdx = lastEventIdx >= 0 ? lastEventIdx : nowIdx;
  const basePts = nowIdx >= 0 ? coords.slice(0, splitIdx + 1) : [];
  const accentPts =
    lastEventIdx >= 0 && nowIdx > lastEventIdx ? coords.slice(lastEventIdx, nowIdx + 1) : [];
  const forecastPts = nowIdx >= 0 && nowIdx < coords.length - 1 ? coords.slice(nowIdx) : [];
  const kpis = computeForecastKpis(points, nowIdx, lastEvent);

  return {
    nowIdx,
    lastEventIdx,
    maxY,
    yTicks,
    coords,
    baseHistPath: toLinePath(basePts),
    baseAreaPath: toAreaPath(basePts, bottomY),
    accentHistPath: toLinePath(accentPts),
    accentAreaPath: toAreaPath(accentPts, bottomY),
    forecastLinePath: toLinePath(forecastPts),
    likelyFanPath: buildFanPolygon(points, nowIdx, maxY, 1),
    possibleFanPath: buildFanPolygon(points, nowIdx, maxY, 2),
    ...kpis,
  };
}
