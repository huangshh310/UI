// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const mcRoot = [
  "group/mc @container/mc box-border grid grid-cols-1 min-w-0 w-full max-w-[520px] font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.07)]",
].join(" ");

export const mcInner = [
  "grid grid-cols-1 min-w-0 gap-3.5",
  "group-data-[surface=classic]/mc:rounded-2xl group-data-[surface=classic]/mc:border group-data-[surface=classic]/mc:border-border/75 group-data-[surface=classic]/mc:bg-card group-data-[surface=classic]/mc:p-5 group-data-[surface=classic]/mc:shadow-2xs",
].join(" ");

export const mcHeader = "flex flex-wrap items-center justify-between gap-2";

export const mcTitleGroup = "flex min-w-0 items-center gap-2";

export const mcTitle =
  "m-0 truncate text-[15px] leading-snug font-semibold tracking-[-0.01em] text-card-foreground";

export const mcLiveBadge =
  "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#e0338f]/10 px-2 py-0.5 text-[11px] leading-4 font-medium text-[#e0338f] dark:bg-[#e0338f]/18";

export const mcPeriod = "shrink-0 text-xs text-muted-foreground tabular-nums";

export const mcTotalsRow = "flex flex-wrap items-baseline gap-x-5 gap-y-1.5";

export const mcTotalItem = "inline-flex items-baseline gap-1.5";

export const mcTotalLabel = "text-xs text-muted-foreground";

export const mcTotalValue = "text-[13px] font-semibold text-card-foreground tabular-nums";

export const mcPlotFigure = [
  "relative m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg pt-1 outline-none",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const mcGridLine =
  "pointer-events-none absolute inset-x-0 border-t border-dashed border-border";

export const mcBarSlot = "relative flex h-full flex-1 cursor-pointer items-end justify-center";

export const mcBar = [
  "relative w-[min(11px,64%)] origin-bottom overflow-hidden rounded-[3.5px]",
  "transition-[height,opacity] duration-(--ui-duration-fast) ease-out",
].join(" ");

export const mcTooltipCard = [
  "pointer-events-none absolute top-0 z-(--ui-z-popover) w-[212px] rounded-xl p-3 text-xs shadow-lg",
  "bg-foreground text-background dark:bg-popover dark:text-popover-foreground dark:ring-1 dark:ring-border",
].join(" ");

export const mcTooltipPill = [
  "pointer-events-none absolute top-0 z-(--ui-z-popover) inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs shadow-lg",
  "bg-foreground text-background dark:bg-popover dark:text-popover-foreground dark:ring-1 dark:ring-border",
].join(" ");

export const mcTooltipDivider = "my-2 border-t border-background/15 dark:border-border";

export const mcBreakdownTrack =
  "h-1 w-9 shrink-0 overflow-hidden rounded-full bg-background/20 dark:bg-muted";

export const mcBreakdownFill = "block h-full rounded-full bg-background/85 dark:bg-foreground/85";
export type MeteringChartSurface = "clean" | "classic";

export interface MeteringBreakdownPart {
  label: string;
  value: number;
  logo?: ReactNode;
}

export interface MeteringDay {
  label: string;
  value: number;
  breakdown?: readonly MeteringBreakdownPart[];
}

export interface MeteringTotal {
  label: string;
  value: number;
  format?: (n: number) => string;
}

export interface MeteringChartData {
  title: string;
  period?: string;
  days: readonly MeteringDay[];
  totals?: readonly MeteringTotal[];
}

export interface MeteringChartLabels extends DataStateLabels {
  defaultTitle: string;
  live: string;
  other: string;
  plotAriaLabel: (title: string, count: number) => string;
}

export interface MeteringChartBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  live?: boolean;
  badge?: string;
  format?: (n: number) => string;
  axisFormat?: (n: number) => string;
  colors?: readonly string[];
  accent?: string;
  height?: number;
  breakdownLimit?: number;
  activeIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  surface?: MeteringChartSurface;
  labels?: Partial<MeteringChartLabels>;
}

export type MeteringChartProps<TSource = MeteringChartData> = MeteringChartBaseProps &
  DataSourceProps<MeteringChartData, TSource>;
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

interface NiceAxisScale {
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

interface NormalizedBreakdownItem {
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

function useRollingTotals(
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

function stripMeteringChartProps<TSource>(props: MeteringChartProps<TSource>) {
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
const BreakdownRow = ({ item }: { item: NormalizedBreakdownItem }) => (
  <li data-slot="metering-chart-breakdown-row" className="flex items-center gap-2 text-[11px]">
    <span className="inline-flex size-3 shrink-0 items-center justify-center">
      {item.logo ?? (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-background/45 dark:bg-muted-foreground"
        />
      )}
    </span>
    <span className="min-w-0 flex-1 truncate">{item.label}</span>
    <span className={mcBreakdownTrack} aria-hidden="true">
      <span className={mcBreakdownFill} style={{ width: `${item.pct}%` }} />
    </span>
    <span className="w-7 shrink-0 text-right tabular-nums opacity-80">{item.pct}%</span>
  </li>
);

interface TooltipBaseProps {
  day: MeteringDay;
  centerPct: number;
  isLiveBar: boolean;
  badgeText: string;
  format: (n: number) => string;
}

const TooltipPill = ({ day, centerPct, isLiveBar, badgeText, format }: TooltipBaseProps) => (
  <output
    aria-live="polite"
    data-slot="metering-chart-tooltip"
    data-variant="pill"
    className={mcTooltipPill}
    style={{
      left: `${Math.min(86, Math.max(14, centerPct))}%`,
      transform: "translate(-50%, -25%)",
    }}
  >
    <span className="font-semibold tabular-nums">{format(day.value)}</span>
    <span className="opacity-70">{day.label}</span>
    {isLiveBar && <span className="text-[10px] font-medium text-[#ff6bb5]">{badgeText}</span>}
  </output>
);

const TooltipBreakdown = ({
  day,
  centerPct,
  isLiveBar,
  badgeText,
  format,
  parts,
}: TooltipBaseProps & { parts: readonly NormalizedBreakdownItem[] }) => {
  const flipLeft = centerPct > 55;
  const posStyle = flipLeft
    ? { right: `${Math.max(0, 100 - centerPct)}%`, transform: "translateX(-10px)" }
    : { left: `${Math.max(0, centerPct)}%`, transform: "translateX(10px)" };

  return (
    <output
      aria-live="polite"
      data-slot="metering-chart-tooltip"
      data-variant="breakdown"
      data-side={flipLeft ? "left" : "right"}
      className={mcTooltipCard}
      style={posStyle}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold tabular-nums">{format(day.value)}</span>
        <span className="flex items-center gap-1.5 text-[11px] opacity-75">
          <span>{day.label}</span>
          {isLiveBar && <span className="font-medium text-[#ff6bb5]">{badgeText}</span>}
        </span>
      </div>
      <div className={mcTooltipDivider} />
      <ul className="m-0 list-none space-y-1.5 p-0">
        {parts.map((item) => (
          <BreakdownRow key={item.isOther ? "__other__" : item.label} item={item} />
        ))}
      </ul>
    </output>
  );
};

interface MeteringTooltipProps {
  day: MeteringDay;
  index: number;
  total: number;
  isLiveBar: boolean;
  badgeText: string;
  format: (n: number) => string;
  breakdownLimit: number;
  otherLabel: string;
}

function MeteringTooltip(p: MeteringTooltipProps) {
  const parts = useMemo(
    () => normalizeBreakdown(p.day.breakdown, p.breakdownLimit, p.otherLabel),
    [p.day.breakdown, p.breakdownLimit, p.otherLabel],
  );
  const centerPct = ((p.index + 0.5) / Math.max(1, p.total)) * 100;
  if (parts.length === 0) {
    return (
      <TooltipPill
        day={p.day}
        centerPct={centerPct}
        isLiveBar={p.isLiveBar}
        badgeText={p.badgeText}
        format={p.format}
      />
    );
  }
  return (
    <TooltipBreakdown
      day={p.day}
      centerPct={centerPct}
      isLiveBar={p.isLiveBar}
      badgeText={p.badgeText}
      format={p.format}
      parts={parts}
    />
  );
}
const GRID_RATIOS = [0, 1 / 3, 2 / 3, 1] as const;

function resolveNextPlotIndex(
  key: string,
  current: number | null,
  total: number,
): number | null | undefined {
  if (total <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(total - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? total - 1 : Math.max(0, current - 1);
  return undefined;
}

const LiveBarSweep = () => (
  <motion.span
    aria-hidden="true"
    data-slot="metering-chart-live-sweep"
    className="pointer-events-none absolute inset-x-0 h-3/5"
    style={{
      background:
        "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.42) 50%, transparent 100%)",
    }}
    initial={{ y: "120%" }}
    animate={{ y: ["120%", "-120%"] }}
    transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }}
  />
);

interface BarSlotProps {
  day: MeteringDay;
  index: number;
  maxY: number;
  baseColor: string;
  isLiveBar: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  onHover: (index: number) => void;
}

const MeteringBarSlot = (p: BarSlotProps) => {
  const pct =
    p.day.value <= 0 ? 0 : Math.max(2, Math.min(100, (p.day.value / Math.max(1, p.maxY)) * 100));
  const bg = `linear-gradient(180deg, ${p.baseColor} 0%, color-mix(in srgb, ${p.baseColor} 42%, transparent) 100%)`;
  const transition = p.reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, delay: p.index * 0.018, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div
      data-slot="metering-chart-bar-slot"
      data-index={p.index}
      onMouseEnter={() => p.onHover(p.index)}
      className={mcBarSlot}
    >
      <motion.div
        data-slot="metering-chart-bar"
        data-index={p.index}
        data-active={String(p.isActive)}
        data-dimmed={String(p.isDimmed)}
        data-live={String(p.isLiveBar)}
        className={cn(mcBar, p.isDimmed ? "opacity-40" : "opacity-100")}
        style={{ height: `${pct}%`, originY: 1, background: bg }}
        initial={p.reducedMotion ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={transition}
      >
        {p.isLiveBar && !p.reducedMotion && <LiveBarSweep />}
      </motion.div>
    </div>
  );
};

const YAxisColumn = ({
  ticks,
  height,
  axisFormat,
}: {
  ticks: readonly [number, number, number, number];
  height: number;
  axisFormat: (n: number) => string;
}) => (
  <div
    aria-hidden="true"
    data-slot="metering-chart-y-axis"
    className="relative min-w-7 select-none text-right text-[11px] leading-none text-muted-foreground tabular-nums"
    style={{ height }}
  >
    {ticks.map((tick, idx) => (
      <span
        key={idx}
        className="absolute right-0 -translate-y-1/2"
        style={{ top: `${GRID_RATIOS[idx]! * 100}%` }}
      >
        {axisFormat(tick)}
      </span>
    ))}
  </div>
);

const XAxisRow = ({ days }: { days: readonly MeteringDay[] }) => {
  const tickIndices = useMemo(() => computeXAxisTickIndices(days.length), [days.length]);
  return (
    <div
      aria-hidden="true"
      data-slot="metering-chart-x-axis"
      className="relative col-start-2 h-4 select-none text-[11px] leading-4 text-muted-foreground tabular-nums"
    >
      {tickIndices.map((idx) => (
        <span
          key={idx}
          className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
          style={{ left: `${((idx + 0.5) / Math.max(1, days.length)) * 100}%` }}
        >
          {days[idx]?.label}
        </span>
      ))}
    </div>
  );
};

interface MeteringPlotProps {
  days: readonly MeteringDay[];
  titleText: string;
  live: boolean;
  badgeText: string;
  colors: readonly string[];
  accent: string;
  height: number;
  breakdownLimit: number;
  format: (n: number) => string;
  axisFormat: (n: number) => string;
  labels: MeteringChartLabels;
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
  reducedMotion: boolean;
}

const PlotBarsLayer = ({ p, maxY }: { p: MeteringPlotProps; maxY: number }) => (
  <div className="relative z-10 flex h-full w-full items-end">
    {p.days.map((day, idx) => {
      const isLiveBar = p.live && idx === p.days.length - 1;
      const color = isLiveBar ? p.accent : interpolatePaletteColor(p.colors, idx, p.days.length);
      return (
        <MeteringBarSlot
          key={`${day.label}-${idx}`}
          day={day}
          index={idx}
          maxY={maxY}
          baseColor={color}
          isLiveBar={isLiveBar}
          isActive={p.activeIndex === idx}
          isDimmed={p.activeIndex !== null && p.activeIndex !== idx}
          reducedMotion={p.reducedMotion}
          onHover={p.onActiveIndexChange}
        />
      );
    })}
  </div>
);

const PlotBarsStage = ({ p, maxY }: { p: MeteringPlotProps; maxY: number }) => {
  const activeDay = p.activeIndex !== null ? p.days[p.activeIndex] : undefined;
  return (
    <div
      className="relative min-w-0"
      style={{ height: p.height }}
      onMouseLeave={() => p.onActiveIndexChange(null)}
    >
      {GRID_RATIOS.map((ratio, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={mcGridLine}
          style={{ top: `${ratio * 100}%` }}
        />
      ))}
      <PlotBarsLayer p={p} maxY={maxY} />
      {activeDay && p.activeIndex !== null && (
        <MeteringTooltip
          day={activeDay}
          index={p.activeIndex}
          total={p.days.length}
          isLiveBar={p.live && p.activeIndex === p.days.length - 1}
          badgeText={p.badgeText}
          format={p.format}
          breakdownLimit={p.breakdownLimit}
          otherLabel={p.labels.other}
        />
      )}
    </div>
  );
};

function MeteringPlot(props: MeteringPlotProps) {
  const { maxY, ticks } = useMemo(() => computeNiceAxisScale(props.days), [props.days]);
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const next = resolveNextPlotIndex(event.key, props.activeIndex, props.days.length);
    if (next === undefined) return;
    event.preventDefault();
    props.onActiveIndexChange(next);
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 绘图区支持方向键、Home 与 End 漫游日计量柱
    <figure
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 绘图区需支持键盘聚焦漫游
      tabIndex={0}
      aria-label={props.labels.plotAriaLabel(props.titleText, props.days.length)}
      data-slot="metering-chart-plot"
      onKeyDown={handleKeyDown}
      onBlur={() => props.onActiveIndexChange(null)}
      className={mcPlotFigure}
    >
      <YAxisColumn ticks={ticks} height={props.height} axisFormat={props.axisFormat} />
      <PlotBarsStage p={props} maxY={maxY} />
      <XAxisRow days={props.days} />
    </figure>
  );
}
const LiveArcIcon = ({ reducedMotion }: { reducedMotion: boolean }) => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    aria-hidden="true"
    className={cn("size-3 shrink-0", !reducedMotion && "animate-spin")}
  >
    <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
    <path
      d="M6 1.5A4.5 4.5 0 0 1 10.5 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const MeteringHeader = ({
  titleId,
  title,
  live,
  badgeText,
  period,
  reducedMotion,
}: {
  titleId: string;
  title: ReactNode;
  live: boolean;
  badgeText: string;
  period?: string;
  reducedMotion: boolean;
}) => (
  <header data-slot="metering-chart-header" className={mcHeader}>
    <div className={mcTitleGroup}>
      <h3 id={titleId} className={mcTitle}>
        {title}
      </h3>
      {live && (
        <span data-slot="metering-chart-live-badge" className={mcLiveBadge}>
          <LiveArcIcon reducedMotion={reducedMotion} />
          <span>{badgeText}</span>
        </span>
      )}
    </div>
    {period && (
      <span data-slot="metering-chart-period" className={mcPeriod}>
        {period}
      </span>
    )}
  </header>
);

const MeteringTotalsStrip = ({
  totals,
  reducedMotion,
}: {
  totals: readonly MeteringTotal[];
  reducedMotion: boolean;
}) => {
  const displayed = useRollingTotals(totals, reducedMotion);
  return (
    <div data-slot="metering-chart-totals" className={mcTotalsRow}>
      {totals.map((item, idx) => {
        const val = displayed[idx] ?? item.value;
        const formatted = item.format ? item.format(val) : defaultCompactFormat(val);
        return (
          <div key={item.label} className={mcTotalItem}>
            <span className={mcTotalLabel}>{item.label}</span>
            <span className={mcTotalValue}>{formatted}</span>
          </div>
        );
      })}
    </div>
  );
};

interface MeteringModel {
  status: ReturnType<typeof resolveDataStatus>;
  settled: MeteringChartData | undefined;
  labels: MeteringChartLabels;
  reducedMotion: boolean;
  activeIndex: number | null;
  handleActiveChange: (index: number | null) => void;
  title: { node: ReactNode; text: string };
  badgeText: string;
}

const MeteringBody = ({
  props,
  model,
}: {
  props: MeteringChartBaseProps;
  model: MeteringModel;
}) => (
  <DataState
    status={model.status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={model.labels}
    skeletonRows={4}
  >
    {model.settled && (
      <>
        {model.settled.totals && model.settled.totals.length > 0 && (
          <MeteringTotalsStrip totals={model.settled.totals} reducedMotion={model.reducedMotion} />
        )}
        <MeteringPlot
          days={model.settled.days}
          titleText={model.title.text}
          live={Boolean(props.live)}
          badgeText={model.badgeText}
          colors={props.colors ?? DEFAULT_METERING_COLORS}
          accent={props.accent ?? DEFAULT_METERING_ACCENT}
          height={props.height ?? 168}
          breakdownLimit={props.breakdownLimit ?? 4}
          format={props.format ?? defaultValueFormat}
          axisFormat={props.axisFormat ?? defaultCompactFormat}
          labels={model.labels}
          activeIndex={model.activeIndex}
          onActiveIndexChange={model.handleActiveChange}
          reducedMotion={model.reducedMotion}
        />
      </>
    )}
  </DataState>
);

function useControllableIndex(
  controlled: number | null | undefined,
  onChange?: (index: number | null) => void,
): [number | null, (index: number | null) => void] {
  const [inner, setInner] = useState<number | null>(null);
  const value = controlled !== undefined ? controlled : inner;
  const update = (next: number | null) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, update];
}

function resolveTitle(propTitle: ReactNode, dataTitle: string | undefined, fallback: string) {
  const node = propTitle ?? dataTitle ?? fallback;
  return { node, text: typeof node === "string" ? node : (dataTitle ?? fallback) };
}

function useMeteringModel<TSource>(props: MeteringChartProps<TSource>): MeteringModel {
  const data = useAdaptedData(props);
  const isMissing = !data || data.days.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const labels = useMemo(
    () => ({ ...DEFAULT_METERING_CHART_LABELS, ...props.labels }),
    [props.labels],
  );
  const reducedMotion = Boolean(useReducedMotion());
  const [activeIndex, handleActiveChange] = useControllableIndex(
    props.activeIndex,
    props.onActiveIndexChange,
  );
  return {
    status,
    settled,
    labels,
    reducedMotion,
    activeIndex,
    handleActiveChange,
    title: resolveTitle(props.title, data?.title, labels.defaultTitle),
    badgeText: props.badge ?? labels.live,
  };
}

export function MeteringChart<TSource = MeteringChartData>(props: MeteringChartProps<TSource>) {
  const titleId = useId();
  const model = useMeteringModel(props);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={model.status === "loading" || undefined}
      data-slot="metering-chart"
      data-surface={props.surface ?? "clean"}
      data-status={model.status}
      className={cn(mcRoot, props.className)}
      {...stripMeteringChartProps(props)}
    >
      <div className={mcInner}>
        <MeteringHeader
          titleId={titleId}
          title={model.title.node}
          live={Boolean(props.live)}
          badgeText={model.badgeText}
          period={model.settled?.period}
          reducedMotion={model.reducedMotion}
        />
        <MeteringBody props={props} model={model} />
      </div>
    </section>
  );
}
