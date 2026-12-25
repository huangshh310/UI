// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TrendChart：面向卡片与看板的轻量趋势图。支持折线、面积、柱状与迷你图形态，
 * 具备同期对比、指针与键盘漫游、多图联动漫游、adapter 适配及加载 / 空 / 错误状态。
 */

import {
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
  type PointerEvent,
  useId,
  useMemo,
  useState,
} from "react";

export const tcRoot = [
  "group/tc relative box-border w-full min-w-0 font-sans text-xs text-card-foreground antialiased tabular-nums select-none",
].join(" ");

export const tcPlotFrame = [
  "relative m-0 w-full min-w-0 cursor-crosshair rounded-md outline-none touch-pan-y",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tcGridLine = [
  "w-full border-t border-border/80",
  "group-data-[surface=classic]/tc:border-dashed group-data-[surface=classic]/tc:border-border-strong/80",
].join(" ");

export const tcYAxisCol = [
  "flex shrink-0 flex-col justify-between pr-2.5 text-right text-[11px] leading-none text-muted-foreground tabular-nums",
].join(" ");

export const tcXAxisRow = [
  "mt-2 flex items-center justify-between gap-2 text-[11px] leading-none text-muted-foreground tabular-nums",
].join(" ");

export const tcGuideLine = [
  "pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-border-strong",
].join(" ");

export const tcTooltipCard = [
  "pointer-events-none absolute top-1.5 z-20 min-w-[152px] rounded-xl bg-popover px-3 py-2 text-xs text-popover-foreground tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_8px_24px_rgba(0,0,0,0.09)] dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_8px_24px_rgba(0,0,0,0.45)]",
  "group-data-[surface=classic]/tc:rounded-lg",
].join(" ");

export const tcMiniPill = [
  "pointer-events-none absolute -top-7 z-20 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[11px] leading-4 text-background tabular-nums shadow-sm",
].join(" ");

export const tcBarItem = [
  "block h-full flex-1 rounded-t-[3px] transition-opacity duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/tc:rounded-t-[1px]",
  "data-[dim=true]:opacity-35",
].join(" ");
export type TrendChartVariant = "line" | "area" | "bar" | "sparkline";

export type TrendChartAxis = boolean | "x";

export type TrendChartSurface = "clean" | "classic";

export interface TrendFillConfig {
  /** 面积填充顶部起始不透明度（0–1） */
  opacity?: number;
  /** 面积填充渐隐至透明的竖向位置比例（0.1–1） */
  fade?: number;
}

export interface TrendSeries {
  id?: string;
  label: string;
  values: readonly (number | null)[];
  color?: string;
  /** 标记为上一周期对比序列：折线/面积渲染虚线，柱状图渲染柔灰配对柱 */
  previous?: boolean;
}

export interface TrendChartData {
  labels: readonly string[];
  tooltipLabels?: readonly string[];
  series: readonly TrendSeries[];
}

export interface TrendChartLabels extends DataStateLabels {
  chartAria: string;
  sparklineAria: string;
  noValue: string;
}

export interface TrendChartBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onChange">, DataStatusProps {
  variant?: TrendChartVariant;
  format?: (n: number) => string;
  axisFormat?: (n: number) => string;
  height?: number;
  axis?: TrendChartAxis;
  tooltip?: boolean;
  zero?: boolean;
  index?: number | null;
  defaultIndex?: number;
  onIndexChange?: (index: number | null) => void;
  label?: string;
  fill?: TrendFillConfig;
  surface?: TrendChartSurface;
  labels?: Partial<TrendChartLabels>;
}

export type TrendChartProps<TSource = TrendChartData> = TrendChartBaseProps &
  DataSourceProps<TrendChartData, TSource>;
const PLOT_TOP = 5;
const PLOT_BOTTOM = 95;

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

interface TrendDomain {
  min: number;
  max: number;
  ticks: readonly [number, number, number];
}

interface TrendCoord {
  index: number;
  x: number;
  y: number;
  value: number;
}

interface TrendSegment {
  path: string;
  coords: TrendCoord[];
}

interface TrendBarSlot {
  seriesIndex: number;
  color: string;
  previous: boolean;
  value: number | null;
  heightPct: number;
}

interface TrendBarGroup {
  index: number;
  bars: TrendBarSlot[];
}

function clampNum(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function defaultTrendFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function resolveSeriesColor(series: TrendSeries, index: number): string {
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

function pointX(index: number, count: number): number {
  return count <= 1 ? 50 : (index / (count - 1)) * 100;
}

function pointY(value: number, domain: TrendDomain): number {
  const span = domain.max - domain.min;
  if (span <= 0) return (PLOT_TOP + PLOT_BOTTOM) / 2;
  const ratio = (value - domain.min) / span;
  return PLOT_BOTTOM - ratio * (PLOT_BOTTOM - PLOT_TOP);
}

function activeXPercent(index: number, count: number, isBar: boolean): number {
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

function buildBarGroups(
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

function pickXTicks(labels: readonly string[]): { index: number; label: string }[] {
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

function resolvePointerIndex(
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

function resolveKeyIndex(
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
const TREND_EASE = [0.22, 1, 0.36, 1] as const;

interface ComputedSeries {
  series: TrendSeries;
  seriesIndex: number;
  color: string;
  segments: TrendSegment[];
  areas: string[];
}

function computeSvgSeries(
  series: readonly TrendSeries[],
  count: number,
  domain: TrendDomain,
  showArea: boolean,
): ComputedSeries[] {
  const baselineY = domain.min <= 0 && domain.max >= 0 ? pointY(0, domain) : 100;
  return series.map((item, seriesIndex) => {
    const segments = buildLineSegments(item.values, count, domain);
    return {
      series: item,
      seriesIndex,
      color: resolveSeriesColor(item, seriesIndex),
      segments,
      areas: showArea ? buildAreaPaths(segments, baselineY) : [],
    };
  });
}

function TrendSvgDefs(
  p: Pick<TrendPlotVisualProps, "fill" | "reducedMotion"> & {
    clipId: string;
    gradPrefix: string;
    computed: readonly ComputedSeries[];
    showArea: boolean;
    isSparkline: boolean;
    animKey: string;
  },
) {
  const startOpacity = clampNum(p.fill?.opacity ?? (p.isSparkline ? 0.16 : 0.2), 0, 1);
  const fadePct = Math.round(clampNum(p.fill?.fade ?? 1, 0.1, 1) * 100);
  const transition = p.reducedMotion ? { duration: 0 } : { duration: 0.55, ease: TREND_EASE };
  return (
    <defs>
      <clipPath id={p.clipId}>
        <motion.rect
          key={p.animKey}
          x={0}
          y={-6}
          height={112}
          initial={p.reducedMotion ? { width: 100 } : { width: 0 }}
          animate={{ width: 100 }}
          transition={transition}
        />
      </clipPath>
      {p.showArea &&
        p.computed.map((item) =>
          item.series.previous ? null : (
            <linearGradient
              key={`g-${item.seriesIndex}`}
              id={`${p.gradPrefix}-${item.seriesIndex}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={item.color} stopOpacity={startOpacity} />
              <stop offset={`${fadePct}%`} stopColor={item.color} stopOpacity={0} />
            </linearGradient>
          ),
        )}
    </defs>
  );
}

function TrendStrokePaths(p: {
  ordered: readonly ComputedSeries[];
  gradPrefix: string;
  showArea: boolean;
}) {
  return (
    <>
      {p.showArea &&
        p.ordered.map((item) =>
          item.series.previous
            ? null
            : item.areas.map((d, idx) => (
                <path
                  key={`a-${item.seriesIndex}-${idx}`}
                  data-slot="trend-chart-area"
                  d={d}
                  fill={`url(#${p.gradPrefix}-${item.seriesIndex})`}
                />
              )),
        )}
      {p.ordered.map((item) =>
        item.segments.map((seg, idx) =>
          seg.path ? (
            <path
              key={`l-${item.seriesIndex}-${idx}`}
              data-slot="trend-chart-line"
              data-previous={item.series.previous ? "true" : undefined}
              d={seg.path}
              fill="none"
              stroke={item.color}
              strokeWidth={item.series.previous ? 1.25 : 1.5}
              strokeOpacity={item.series.previous ? 0.55 : 1}
              strokeDasharray={item.series.previous ? "3 3" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ) : null,
        ),
      )}
    </>
  );
}

interface TrendPlotVisualProps {
  series: readonly TrendSeries[];
  count: number;
  domain: TrendDomain;
  variant: TrendChartVariant;
  activeIndex: number | null;
  fill?: TrendFillConfig;
  reducedMotion: boolean;
}

function TrendSvgCanvas(p: Omit<TrendPlotVisualProps, "activeIndex">) {
  const safeId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `tc-clip-${safeId}`;
  const gradPrefix = `tc-grad-${safeId}`;
  const isSparkline = p.variant === "sparkline";
  const showArea = p.variant === "area" || isSparkline;
  const computed = useMemo(
    () => computeSvgSeries(p.series, p.count, p.domain, showArea),
    [p.series, p.count, p.domain, showArea],
  );
  const ordered = [
    ...computed.filter((item) => item.series.previous),
    ...computed.filter((item) => !item.series.previous),
  ];
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block size-full overflow-visible"
    >
      <TrendSvgDefs
        clipId={clipId}
        gradPrefix={gradPrefix}
        computed={computed}
        showArea={showArea}
        isSparkline={isSparkline}
        fill={p.fill}
        animKey={`${p.variant}-${p.count}-${p.series.length}`}
        reducedMotion={p.reducedMotion}
      />
      <g clipPath={`url(#${clipId})`}>
        <TrendStrokePaths ordered={ordered} gradPrefix={gradPrefix} showArea={showArea} />
      </g>
    </svg>
  );
}

function TrendBarColumn(p: {
  group: TrendBarGroup;
  count: number;
  dense: boolean;
  dim: boolean;
  reducedMotion: boolean;
}) {
  const transition = p.reducedMotion
    ? { duration: 0 }
    : { duration: 0.42, delay: Math.min(0.28, p.group.index * 0.012), ease: TREND_EASE };
  return (
    <div
      data-slot="trend-chart-bar-group"
      data-dim={p.dim ? "true" : undefined}
      className={cn("flex h-full min-w-0 flex-1 items-end", p.dense ? "gap-[1px]" : "gap-[3px]")}
    >
      {p.group.bars.map((bar) => (
        <motion.span
          key={`${p.count}-${p.group.index}-${bar.seriesIndex}`}
          data-slot="trend-chart-bar"
          data-previous={bar.previous ? "true" : undefined}
          data-dim={p.dim ? "true" : undefined}
          initial={p.reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={transition}
          className={cn(tcBarItem, bar.previous && "bg-muted-foreground/25")}
          style={{
            height: `${bar.heightPct}%`,
            backgroundColor: bar.previous ? undefined : bar.color,
            transformOrigin: "bottom",
          }}
        />
      ))}
    </div>
  );
}

function TrendPlotVisual(p: TrendPlotVisualProps) {
  const groups = useMemo(
    () => (p.variant === "bar" ? buildBarGroups(p.series, p.count, p.domain) : []),
    [p.variant, p.series, p.count, p.domain],
  );
  const dense = p.count > 16;
  if (p.variant !== "bar") return <TrendSvgCanvas {...p} />;
  return (
    <div
      data-slot="trend-chart-bars"
      className={cn("flex size-full items-end", dense ? "gap-[2px]" : "gap-1.5")}
    >
      {groups.map((group) => (
        <TrendBarColumn
          key={group.index}
          group={group}
          count={p.count}
          dense={dense}
          dim={p.activeIndex !== null && p.activeIndex !== group.index}
          reducedMotion={p.reducedMotion}
        />
      ))}
    </div>
  );
}
function TrendGridBackdrop({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col justify-between"
    >
      <span className={tcGridLine} />
      <span className={tcGridLine} />
      <span className={tcGridLine} />
    </div>
  );
}

interface TrendScrubMarkersProps {
  series: readonly TrendSeries[];
  activeIndex: number;
  xPct: number;
  domain: TrendDomain;
  variant: TrendChartVariant;
}

function TrendScrubMarkers({ series, activeIndex, xPct, domain, variant }: TrendScrubMarkersProps) {
  if (variant === "bar") return null;
  const isSparkline = variant === "sparkline";
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="trend-chart-guide"
        className={tcGuideLine}
        style={{ left: `${xPct}%` }}
      />
      {series.map((item, idx) => {
        const val = item.values[activeIndex];
        if (typeof val !== "number" || !Number.isFinite(val)) return null;
        const small = isSparkline || Boolean(item.previous);
        return (
          <span
            key={item.id ?? `${item.label}-${idx}`}
            aria-hidden="true"
            data-slot="trend-chart-dot"
            className={cn(
              "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card",
              small ? "size-1.5" : "size-2",
            )}
            style={{
              left: `${xPct}%`,
              top: `${pointY(val, domain)}%`,
              backgroundColor: resolveSeriesColor(item, idx),
            }}
          />
        );
      })}
    </>
  );
}

interface TrendTooltipCardProps {
  data: TrendChartData;
  activeIndex: number;
  xPct: number;
  format: (n: number) => string;
  noValue: string;
}

function TrendTooltipCard({ data, activeIndex, xPct, format, noValue }: TrendTooltipCardProps) {
  const title = data.tooltipLabels?.[activeIndex] ?? data.labels[activeIndex] ?? "";
  const flipLeft = xPct > 56;
  const posStyle = flipLeft
    ? { right: `${100 - xPct}%`, marginRight: 10 }
    : { left: `${xPct}%`, marginLeft: 10 };

  return (
    <output
      aria-live="polite"
      data-slot="trend-chart-tooltip"
      className={tcTooltipCard}
      style={posStyle}
    >
      <span className="block font-medium text-popover-foreground">{title}</span>
      <span aria-hidden="true" className="my-1.5 block border-t border-border" />
      <span className="grid gap-1">
        {data.series.map((item, idx) => {
          const val = item.values[activeIndex];
          const formatted = typeof val === "number" && Number.isFinite(val) ? format(val) : noValue;
          const color = resolveSeriesColor(item, idx);
          return (
            <span
              key={item.id ?? `${item.label}-${idx}`}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                {item.previous ? (
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 shrink-0 border-t-[1.5px] border-dashed"
                    style={{ borderColor: color }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-block size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                )}
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-medium text-popover-foreground tabular-nums">{formatted}</span>
            </span>
          );
        })}
      </span>
    </output>
  );
}

interface TrendMiniPillProps {
  data: TrendChartData;
  activeIndex: number;
  xPct: number;
  format: (n: number) => string;
  noValue: string;
}

function resolvePillAnchor(xPct: number) {
  if (xPct < 22) return { alignClass: "left-0", posStyle: undefined };
  if (xPct > 78) return { alignClass: "right-0", posStyle: undefined };
  return { alignClass: "-translate-x-1/2", posStyle: { left: `${xPct}%` } };
}

function formatPrimaryAt(
  data: TrendChartData,
  activeIndex: number,
  format: (n: number) => string,
  noValue: string,
): string {
  const primary = data.series.find((s) => !s.previous) ?? data.series[0];
  const val = primary?.values[activeIndex];
  return typeof val === "number" && Number.isFinite(val) ? format(val) : noValue;
}

function TrendMiniPill({ data, activeIndex, xPct, format, noValue }: TrendMiniPillProps) {
  const formatted = formatPrimaryAt(data, activeIndex, format, noValue);
  const dateLabel = data.tooltipLabels?.[activeIndex] ?? data.labels[activeIndex] ?? "";
  const { alignClass, posStyle } = resolvePillAnchor(xPct);

  return (
    <output
      aria-live="polite"
      data-slot="trend-chart-pill"
      className={cn(tcMiniPill, alignClass)}
      style={posStyle}
    >
      <strong className="font-semibold">{formatted}</strong>
      {dateLabel && <span className="opacity-80">{dateLabel}</span>}
    </output>
  );
}

interface TrendScrubOverlayProps {
  data: TrendChartData;
  activeIndex: number | null;
  domain: TrendDomain;
  variant: TrendChartVariant;
  showCard: boolean;
  showTooltip: boolean;
  format: (n: number) => string;
  noValue: string;
}

function TrendScrubOverlay({
  data,
  activeIndex,
  domain,
  variant,
  showCard,
  showTooltip,
  format,
  noValue,
}: TrendScrubOverlayProps) {
  if (activeIndex === null) return null;
  const xPct = activeXPercent(activeIndex, data.labels.length, variant === "bar");
  return (
    <>
      <TrendScrubMarkers
        series={data.series}
        activeIndex={activeIndex}
        xPct={xPct}
        domain={domain}
        variant={variant}
      />
      {showTooltip &&
        (showCard ? (
          <TrendTooltipCard
            data={data}
            activeIndex={activeIndex}
            xPct={xPct}
            format={format}
            noValue={noValue}
          />
        ) : (
          <TrendMiniPill
            data={data}
            activeIndex={activeIndex}
            xPct={xPct}
            format={format}
            noValue={noValue}
          />
        ))}
    </>
  );
}
const EMPTY_SERIES: readonly TrendSeries[] = [];

function stripTrendChartProps<TSource>(props: TrendChartProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    format: _f,
    axisFormat: _af,
    height: _h,
    axis: _ax,
    tooltip: _tt,
    zero: _z,
    index: _i,
    defaultIndex: _di,
    onIndexChange: _oi,
    label: _lb,
    fill: _fl,
    surface: _sf,
    labels: _lbs,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useTrendIndex(
  count: number,
  controlled: number | null | undefined,
  defaultIndex: number | undefined,
  onIndexChange?: (index: number | null) => void,
) {
  const [inner, setInner] = useState<number | null>(defaultIndex ?? null);
  const raw = controlled !== undefined ? controlled : inner;
  const activeIndex = raw !== null && raw >= 0 && raw < count ? raw : null;
  const setActive = (next: number | null) => {
    if (next === activeIndex) return;
    if (controlled === undefined) setInner(next);
    onIndexChange?.(next);
  };
  return { activeIndex, setActive };
}

function resolveAxisFlags(axis: TrendChartAxis | undefined, isSparkline: boolean) {
  const effective = axis ?? !isSparkline;
  return { showYAxis: effective === true, showXAxis: effective === true || effective === "x" };
}

function resolveTrendOptions(props: TrendChartBaseProps, labels: TrendChartLabels) {
  const variant = props.variant ?? "line";
  const isSparkline = variant === "sparkline";
  const format = props.format ?? defaultTrendFormat;
  return {
    variant,
    isSparkline,
    ...resolveAxisFlags(props.axis, isSparkline),
    height: props.height ?? (isSparkline ? 40 : 168),
    showTooltip: props.tooltip ?? true,
    ariaLabel: props.label ?? (isSparkline ? labels.sparklineAria : labels.chartAria),
    format,
    axisFormat: props.axisFormat ?? format,
  };
}

function useTrendView(props: TrendChartBaseProps, adapted: TrendChartData | undefined) {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_TREND_CHART_LABELS, ...props.labels }),
    [props.labels],
  );
  const opts = resolveTrendOptions(props, labels);
  const series = adapted?.series ?? EMPTY_SERIES;
  const zero = props.zero ?? true;
  const domain = useMemo(
    () => computeTrendDomain(series, zero, opts.variant === "bar"),
    [series, zero, opts.variant],
  );
  const { activeIndex, setActive } = useTrendIndex(
    adapted?.labels.length ?? 0,
    props.index,
    props.defaultIndex,
    props.onIndexChange,
  );
  return {
    ...opts,
    domain,
    activeIndex,
    fill: props.fill,
    labels,
    reducedMotion,
    onActiveChange: setActive,
  };
}

type TrendView = ReturnType<typeof useTrendView>;

function TrendPlotFigure({ data, view }: { data: TrendChartData; view: TrendView }) {
  const count = data.labels.length;
  const scrub = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    view.onActiveChange(resolvePointerIndex(e.clientX, rect, count, view.variant === "bar"));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const next = resolveKeyIndex(e.key, view.activeIndex, count);
    if (next === undefined) return;
    e.preventDefault();
    view.onActiveChange(next);
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 绘图区需响应指针与方向键漫游
    <figure
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 绘图区支持键盘聚焦与逐点漫游
      tabIndex={0}
      aria-label={view.ariaLabel}
      data-slot="trend-chart-plot"
      className={tcPlotFrame}
      style={{ height: view.height }}
      onPointerMove={scrub}
      onPointerDown={scrub}
      onPointerLeave={() => view.onActiveChange(null)}
      onBlur={() => view.onActiveChange(null)}
      onKeyDown={onKeyDown}
    >
      <TrendGridBackdrop show={view.showYAxis} />
      <TrendPlotVisual
        series={data.series}
        count={count}
        domain={view.domain}
        variant={view.variant}
        activeIndex={view.activeIndex}
        fill={view.fill}
        reducedMotion={view.reducedMotion}
      />
      <TrendScrubOverlay
        data={data}
        activeIndex={view.activeIndex}
        domain={view.domain}
        variant={view.variant}
        showCard={view.showYAxis || view.showXAxis}
        showTooltip={view.showTooltip}
        format={view.format}
        noValue={view.labels.noValue}
      />
    </figure>
  );
}

function TrendPlotLayout({ data, view }: { data: TrendChartData; view: TrendView }) {
  const xTicks = useMemo(() => pickXTicks(data.labels), [data.labels]);
  return (
    <div className="flex w-full min-w-0 items-stretch">
      {view.showYAxis && (
        <div
          aria-hidden="true"
          data-slot="trend-chart-y-axis"
          className={tcYAxisCol}
          style={{ height: view.height }}
        >
          {view.domain.ticks.map((tick, idx) => (
            <span key={idx}>{view.axisFormat(tick)}</span>
          ))}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <TrendPlotFigure data={data} view={view} />
        {view.showXAxis && xTicks.length > 0 && (
          <div aria-hidden="true" data-slot="trend-chart-x-axis" className={tcXAxisRow}>
            {xTicks.map((tick) => (
              <span key={tick.index}>{tick.label}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TrendChart<TSource = TrendChartData>(props: TrendChartProps<TSource>) {
  const adapted = useAdaptedData(props);
  const empty = !adapted || adapted.labels.length === 0 || adapted.series.length === 0;
  const status = resolveDataStatus(props.status, empty);
  const view = useTrendView(props, adapted);
  return (
    <div
      data-slot="trend-chart"
      data-variant={view.variant}
      data-surface={props.surface ?? "clean"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(tcRoot, props.className)}
      {...stripTrendChartProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={view.isSparkline ? 1 : 3}
      >
        {adapted && <TrendPlotLayout data={adapted} view={view} />}
      </DataState>
    </div>
  );
}
