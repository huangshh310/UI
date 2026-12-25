"use client";

import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type {
  MeteringBreakdownPart,
  MeteringChartLabels,
  MeteringChartProps,
  MeteringDay,
  MeteringTotal,
} from "./metering-chart.types.js";

export const DEFAULT_METERING_COLORS = [
  "#b9dafa",
  "#c6d2f5",
  "#d4cbf3",
  "#dccff1",
  "#e8dfec",
  "#dcdcef",
  "#d2d7f3",
] as const;

export const DEFAULT_METERING_ACCENT = "#5e5cff";

export const DEFAULT_METERING_CHART_LABELS: MeteringChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无计量数据",
  defaultTitle: "计量图表",
  live: "实时",
  other: "其他",
  plotAriaLabel: (title, count) =>
    `${title}，共 ${count} 天计量柱状图，可使用左右方向键、Home 与 End 浏览明细`,
};

const NICE_STEP_MULTIPLIERS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
const ROLLING_DURATION_MS = 280;

export function defaultCompactFormat(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe === 0) return "0";
  if (safe >= 1_000_000) {
    const m = safe / 1_000_000;
    return `${Number.isInteger(m) ? m : Number(m.toFixed(1))}M`;
  }
  if (safe >= 1000) {
    const k = safe / 1000;
    return `${Number.isInteger(k) ? k : Number(k.toFixed(1))}k`;
  }
  return String(Math.round(safe));
}

export function defaultValueFormat(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  return Math.round(safe).toLocaleString("en-US");
}

function parseHexRgb(color: string): readonly [number, number, number] | null {
  const raw = color.trim();
  if (!raw.startsWith("#")) return null;
  const body = raw.slice(1);
  const full =
    body.length === 3 ? body[0]! + body[0]! + body[1]! + body[1]! + body[2]! + body[2]! : body;
  if (full.length !== 6) return null;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return Number.isNaN(r + g + b) ? null : [r, g, b];
}

function toHexByte(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0");
}

export function interpolatePaletteColor(
  colors: readonly string[],
  index: number,
  total: number,
): string {
  const palette = colors.length > 0 ? colors : DEFAULT_METERING_COLORS;
  if (palette.length === 1 || total <= 1) return palette[0]!;
  const ratio = Math.max(0, Math.min(1, index / (total - 1)));
  const scaled = ratio * (palette.length - 1);
  const lo = Math.floor(scaled);
  const hi = Math.min(palette.length - 1, lo + 1);
  const a = parseHexRgb(palette[lo]!);
  const b = parseHexRgb(palette[hi]!);
  if (!a || !b) return palette[lo]!;
  const t = scaled - lo;
  return `#${toHexByte(a[0] + (b[0] - a[0]) * t)}${toHexByte(a[1] + (b[1] - a[1]) * t)}${toHexByte(a[2] + (b[2] - a[2]) * t)}`;
}

export interface NiceAxisScale {
  maxY: number;
  ticks: readonly [number, number, number, number];
}

export function computeNiceAxisScale(days: readonly MeteringDay[]): NiceAxisScale {
  let peak = 0;
  for (const day of days) {
    if (Number.isFinite(day.value) && day.value > peak) peak = day.value;
  }
  const rawStep = ((peak > 0 ? peak : 3) * 1.12) / 3;
  const mag = 10 ** Math.floor(Math.log10(Math.max(1e-6, rawStep)));
  const factor = NICE_STEP_MULTIPLIERS.find((m) => m >= rawStep / mag) ?? 10;
  const step = Number((factor * mag).toPrecision(12));
  const maxY = Number((step * 3).toPrecision(12));
  return { maxY, ticks: [maxY, Number((step * 2).toPrecision(12)), step, 0] };
}

export function computeXAxisTickIndices(count: number): number[] {
  if (count <= 0) return [];
  if (count <= 3) return Array.from({ length: count }, (_, i) => i);
  const raw = [
    Math.round((count - 1) * 0.2),
    Math.round((count - 1) * 0.5),
    Math.round((count - 1) * 0.8),
  ];
  return raw.filter((idx, pos) => raw.indexOf(idx) === pos);
}

export interface NormalizedBreakdownItem {
  label: string;
  value: number;
  pct: number;
  logo?: ReactNode;
  isOther: boolean;
}

interface GroupedBreakdownPart {
  label: string;
  value: number;
  logo?: ReactNode;
  isOther: boolean;
}

function allocateLargestRemainder(values: readonly number[]): number[] {
  const sum = values.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) return values.map(() => 0);
  const entries = values.map((v, index) => {
    const exact = (v / sum) * 100;
    const floor = Math.floor(exact);
    return { index, floor, frac: exact - floor };
  });
  let remaining = 100 - entries.reduce((acc, item) => acc + item.floor, 0);
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const ranked = [...entries].sort((a, b) => b.frac - a.frac || a.index - b.index);
  for (const item of ranked) {
    if (remaining <= 0) break;
    item.floor += 1;
    remaining -= 1;
  }
  return entries.map((item) => item.floor);
}

export function normalizeBreakdown(
  parts: readonly MeteringBreakdownPart[] | undefined,
  limit: number,
  otherLabel: string,
): NormalizedBreakdownItem[] {
  const positive = (parts ?? []).filter((item) => Number.isFinite(item.value) && item.value > 0);
  if (positive.length === 0) return [];
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const sorted = [...positive].sort((a, b) => b.value - a.value);
  const safeLimit = Math.max(1, Math.floor(limit));
  const grouped: GroupedBreakdownPart[] = sorted
    .slice(0, safeLimit)
    .map((item) => ({ label: item.label, value: item.value, logo: item.logo, isOther: false }));
  if (sorted.length > safeLimit) {
    const tailSum = sorted.slice(safeLimit).reduce((acc, item) => acc + item.value, 0);
    grouped.push({ label: otherLabel, value: tailSum, isOther: true });
  }
  const percents = allocateLargestRemainder(grouped.map((item) => item.value));
  return grouped.map((item, idx) => ({ ...item, pct: percents[idx] ?? 0 }));
}

function hasTotalsDelta(from: readonly number[], to: readonly number[]): boolean {
  if (from.length !== to.length) return true;
  return to.some((target, idx) => Math.abs((from[idx] ?? 0) - target) > 1e-4);
}

export function useRollingTotals(
  totals: readonly MeteringTotal[] | undefined,
  reducedMotion: boolean,
): number[] {
  const targets = totals ? totals.map((item) => item.value) : [];
  const targetKey = targets.join(",");
  const [displayed, setDisplayed] = useState<number[]>(targets);
  const currentRef = useRef<number[]>(targets);

  useEffect(() => {
    const nextTargets = targetKey ? targetKey.split(",").map(Number) : [];
    if (reducedMotion || !hasTotalsDelta(currentRef.current, nextTargets)) {
      currentRef.current = nextTargets;
      setDisplayed(nextTargets);
      return;
    }
    const startValues = nextTargets.map((val, idx) => currentRef.current[idx] ?? val);
    const startedAt = performance.now();
    let frameId = 0;
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - startedAt) / ROLLING_DURATION_MS);
      const eased = 1 - (1 - ratio) ** 3;
      const next =
        ratio >= 1
          ? nextTargets
          : nextTargets.map((val, idx) => startValues[idx]! + (val - startValues[idx]!) * eased);
      currentRef.current = next;
      setDisplayed(next);
      if (ratio < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetKey, reducedMotion]);

  return reducedMotion ? targets : displayed;
}

export function stripMeteringChartProps<TSource>(props: MeteringChartProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _ti,
    live: _li,
    badge: _ba,
    format: _fo,
    axisFormat: _af,
    colors: _co,
    accent: _ac,
    height: _he,
    breakdownLimit: _bl,
    activeIndex: _ai,
    onActiveIndexChange: _oa,
    surface: _sf,
    labels: _lb,
    className: _cl,
    ...rest
  } = props;
  return rest;
}
