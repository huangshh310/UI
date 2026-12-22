// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** TokenForecast：展示智能体每周 Token 消耗走势、模型接入里程碑事件节点与双层置信扇形预测。 */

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
import { Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const tkfRoot = [
  "group/tkf @container/tkf box-border grid grid-cols-1 min-w-0 w-full max-w-[36rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-xl bg-card p-5 gap-4 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:gap-2.5 data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.07)]",
].join(" ");

export const tkfInnerCard = [
  "grid grid-cols-1 min-w-0 gap-4",
  "group-data-[surface=classic]/tkf:rounded-2xl group-data-[surface=classic]/tkf:border group-data-[surface=classic]/tkf:border-border/75 group-data-[surface=classic]/tkf:bg-card group-data-[surface=classic]/tkf:p-4 group-data-[surface=classic]/tkf:shadow-2xs",
].join(" ");

export const tkfSwitchBtn = [
  "cursor-pointer rounded-md border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "data-[active=true]:bg-muted data-[active=true]:text-foreground",
  "group-data-[surface=classic]/tkf:rounded-full group-data-[surface=classic]/tkf:data-[active=true]:bg-card group-data-[surface=classic]/tkf:data-[active=true]:shadow-2xs",
].join(" ");
export type TokenForecastSurface = "clean" | "classic";

export interface ForecastPoint {
  label: string;
  /** 历史实测值 */
  value?: number;
  /** 预测中位数 */
  forecast?: number;
  /** Likely 下界 */
  low?: number;
  /** Likely 上界 */
  high?: number;
  /** X 轴月度刻度标签 */
  tick?: string;
}

export interface ForecastEvent {
  /** 对应 points 中的索引 */
  at: number;
  label: string;
  logo?: ReactNode;
}

export interface ForecastPeriodOption {
  id: string;
  label: string;
}

export interface TokenForecastData {
  points: readonly ForecastPoint[];
  events?: readonly ForecastEvent[];
}

export interface TokenForecastLabels extends DataStateLabels {
  title: string;
  periodGroup: string;
  used: string;
  forecast: string;
  likely: string;
  possible: string;
  sinceEvent: (eventLabel: string) => string;
}

export interface TokenForecastBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  periods?: readonly ForecastPeriodOption[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  onEventSelect?: (event: ForecastEvent) => void;
  unit?: string;
  formatValue?: (value: number) => string;
  labels?: Partial<TokenForecastLabels>;
  surface?: TokenForecastSurface;
}

export type TokenForecastProps<TSource = TokenForecastData> = TokenForecastBaseProps &
  DataSourceProps<TokenForecastData, TSource>;
interface ChartSvgProps {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  hoveredIdx: number | null;
  hoveredEvent: ForecastEvent | null;
  format: (n: number) => string;
  unit: string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
  onHoverIdx: (idx: number | null) => void;
  onHoverEvent: (ev: ForecastEvent | null) => void;
  onSelectEvent?: (ev: ForecastEvent) => void;
}

const ForecastEventStems = ({
  geo,
  events,
  bottomY,
}: {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  bottomY: number;
}) => (
  <>
    {events.map((ev) => {
      const c = geo.coords[ev.at];
      if (!c) return null;
      return (
        <g key={`stem-${ev.at}-${ev.label}`}>
          <line
            x1={c.x}
            y1={PAD_T - 10}
            x2={c.x}
            y2={bottomY}
            stroke="var(--ui-muted-foreground)"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={c.x}
            cy={c.y}
            r="3"
            fill="var(--ui-card)"
            stroke="var(--ui-context-user)"
            strokeWidth="1.6"
          />
        </g>
      );
    })}
  </>
);

const ForecastNowMarker = ({
  geo,
  bottomY,
  reducedMotion,
}: {
  geo: ForecastGeometry;
  bottomY: number;
  reducedMotion: boolean;
}) => {
  const nowCoord = geo.nowIdx >= 0 ? geo.coords[geo.nowIdx] : undefined;
  if (!nowCoord) return null;
  return (
    <g>
      <line
        x1={nowCoord.x}
        y1={PAD_T - 8}
        x2={nowCoord.x}
        y2={bottomY}
        stroke="var(--ui-context-file)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <polygon
        points={`${nowCoord.x - 4},${PAD_T - 14} ${nowCoord.x + 4},${PAD_T - 14} ${nowCoord.x},${PAD_T - 8}`}
        fill="var(--ui-card)"
        stroke="var(--ui-foreground)"
        strokeWidth="1.2"
      />
      {!reducedMotion && (
        <motion.circle
          cx={nowCoord.x}
          cy={nowCoord.y}
          r="5"
          fill="var(--ui-context-user)"
          animate={{ r: [4.5, 9], opacity: [0.35, 0] }}
          transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: "easeOut" }}
        />
      )}
      <circle cx={nowCoord.x} cy={nowCoord.y} r="3.5" fill="var(--ui-context-user)" />
    </g>
  );
};

const ForecastHoverGuide = ({
  geo,
  hoveredIdx,
  bottomY,
}: {
  geo: ForecastGeometry;
  hoveredIdx: number | null;
  bottomY: number;
}) => {
  const coord = hoveredIdx !== null ? geo.coords[hoveredIdx] : undefined;
  if (!coord) return null;
  const stroke = hoveredIdx! > geo.nowIdx ? "var(--ui-context-file)" : "var(--ui-context-user)";
  return (
    <g className="pointer-events-none">
      <line
        x1={coord.x}
        y1={PAD_T}
        x2={coord.x}
        y2={bottomY}
        stroke="var(--ui-foreground)"
        strokeOpacity="0.32"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <circle
        cx={coord.x}
        cy={coord.y}
        r="4.2"
        fill="var(--ui-card)"
        stroke={stroke}
        strokeWidth="2"
      />
    </g>
  );
};

interface SvgNodesProps {
  geo: ForecastGeometry;
  bottomY: number;
  hoveredIdx: number | null;
  reducedMotion: boolean;
  onSelectIdx: (idx: number) => void;
}

const ForecastSvgNodes = ({
  geo,
  bottomY,
  hoveredIdx,
  reducedMotion,
  onSelectIdx,
}: SvgNodesProps) => {
  const hitW = geo.coords.length > 1 ? (CHART_W - PAD_L - PAD_R) / (geo.coords.length - 1) : 24;
  return (
    <>
      <ForecastNowMarker geo={geo} bottomY={bottomY} reducedMotion={reducedMotion} />
      <ForecastHoverGuide geo={geo} hoveredIdx={hoveredIdx} bottomY={bottomY} />
      {geo.coords.map((c) => (
        <ForecastCoordItem
          key={c.index}
          c={c}
          accent={geo.lastEventIdx >= 0 && c.index > geo.lastEventIdx && c.index < geo.nowIdx}
          hitW={hitW}
          bottomY={bottomY}
          onSelectIdx={onSelectIdx}
        />
      ))}
    </>
  );
};

const ForecastTooltipHost = ({ p }: { p: ChartSvgProps }) => {
  if (p.hoveredEvent) return <EventTooltip geo={p.geo} ev={p.hoveredEvent} />;
  if (p.hoveredIdx === null) return null;
  return (
    <PointTooltip
      geo={p.geo}
      idx={p.hoveredIdx}
      format={p.format}
      unit={p.unit}
      labels={p.labels}
    />
  );
};

const ForecastChartCanvas = ({
  p,
  uid,
  reducedMotion,
  selectIdx,
}: {
  p: ChartSvgProps;
  uid: string;
  reducedMotion: boolean;
  selectIdx: (i: number) => void;
}) => {
  const bottomY = CHART_H - PAD_B;
  const animKey = `${p.geo.coords.length}-${p.geo.maxY}`;
  return (
    <svg
      viewBox={`0 0 ${CHART_W} ${CHART_H}`}
      className="block h-56 w-full overflow-visible"
      aria-hidden="true"
    >
      <ForecastSvgDefs
        gradId={`g-${uid}`}
        stripeId={`s-${uid}`}
        fanMaskId={`m-${uid}`}
        fanGradId={`fg-${uid}`}
      />
      <ForecastSvgGrid geo={p.geo} format={p.format} />
      <ForecastSvgPaths
        geo={p.geo}
        gradId={`g-${uid}`}
        stripeId={`s-${uid}`}
        fanMaskId={`m-${uid}`}
        animKey={animKey}
        reducedMotion={reducedMotion}
      />
      <ForecastEventStems geo={p.geo} events={p.events} bottomY={bottomY} />
      <ForecastSvgNodes
        geo={p.geo}
        bottomY={bottomY}
        hoveredIdx={p.hoveredIdx}
        reducedMotion={reducedMotion}
        onSelectIdx={selectIdx}
      />
    </svg>
  );
};

const ForecastSvgChart = (p: ChartSvgProps) => {
  const uid = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const selectIdx = (idx: number) => {
    p.onHoverEvent(null);
    p.onHoverIdx(idx);
  };
  const hoverEvent = (ev: ForecastEvent | null) => {
    p.onHoverIdx(null);
    p.onHoverEvent(ev);
  };
  return (
    <div
      data-slot="token-forecast-chart"
      className="relative w-full"
      onMouseLeave={() => {
        p.onHoverIdx(null);
        p.onHoverEvent(null);
      }}
    >
      <ForecastChartCanvas p={p} uid={uid} reducedMotion={reducedMotion} selectIdx={selectIdx} />
      <ForecastEventPins
        geo={p.geo}
        events={p.events}
        onHover={hoverEvent}
        onSelect={p.onSelectEvent}
      />
      <ForecastTooltipHost p={p} />
    </div>
  );
};
const ForecastSvgDefs = ({
  gradId,
  stripeId,
  fanMaskId,
  fanGradId,
}: {
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  fanGradId: string;
}) => (
  <defs>
    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="var(--ui-context-file)" stopOpacity="0.16" />
      <stop offset="100%" stopColor="var(--ui-context-file)" stopOpacity="0" />
    </linearGradient>
    <pattern
      id={stripeId}
      width="7"
      height="7"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(-45)"
    >
      <line
        x1="0"
        y1="0"
        x2="0"
        y2="7"
        stroke="var(--ui-card)"
        strokeOpacity="0.65"
        strokeWidth="2.2"
      />
    </pattern>
    <linearGradient id={fanGradId} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="white" stopOpacity="1" />
      <stop offset="82%" stopColor="white" stopOpacity="0.95" />
      <stop offset="100%" stopColor="white" stopOpacity="0" />
    </linearGradient>
    <mask id={fanMaskId}>
      <rect
        x={PAD_L}
        y={PAD_T}
        width={CHART_W - PAD_L - PAD_R}
        height={CHART_H - PAD_T - PAD_B}
        fill={`url(#${fanGradId})`}
      />
    </mask>
  </defs>
);

const ForecastCoordItem = ({
  c,
  accent,
  hitW,
  bottomY,
  onSelectIdx,
}: {
  c: ForecastGeometry["coords"][number];
  accent: boolean;
  hitW: number;
  bottomY: number;
  onSelectIdx: (idx: number) => void;
}) => (
  <g>
    {accent && (
      <circle
        cx={c.x}
        cy={c.y}
        r="2.8"
        fill="var(--ui-card)"
        stroke="var(--ui-context-user)"
        strokeWidth="1.6"
      />
    )}
    {c.point.tick && (
      <text
        x={c.x}
        y={CHART_H - 6}
        textAnchor="middle"
        fontSize="10"
        fill="var(--ui-muted-foreground)"
      >
        {c.point.tick}
      </text>
    )}
    <rect
      x={c.x - hitW / 2}
      y={PAD_T}
      width={hitW}
      height={bottomY - PAD_T}
      fill="transparent"
      onMouseEnter={() => onSelectIdx(c.index)}
    />
  </g>
);

const ForecastSvgGrid = ({
  geo,
  format,
}: {
  geo: ForecastGeometry;
  format: (n: number) => string;
}) => (
  <>
    {geo.yTicks.map((val) => {
      const y = PAD_T + (1 - val / geo.maxY) * (CHART_H - PAD_T - PAD_B);
      return (
        <g key={val}>
          <line
            x1={PAD_L}
            y1={y}
            x2={CHART_W - PAD_R}
            y2={y}
            stroke="var(--ui-border)"
            strokeOpacity="0.7"
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
          <text
            x={PAD_L - 6}
            y={y + 3}
            textAnchor="end"
            fontSize="10"
            fill="var(--ui-muted-foreground)"
          >
            {val === 0 ? "0" : format(val)}
          </text>
        </g>
      );
    })}
  </>
);

function formatSignedPct(n: number): string {
  return n >= 0 ? `+${n}%` : `${n}%`;
}

interface ForecastKpiProps {
  geo: ForecastGeometry;
  labels: Pick<TokenForecastLabels, "used" | "forecast" | "sinceEvent">;
  unit: string;
  format: (n: number) => string;
}

const ForecastKpiStrip = ({ geo, labels, unit, format }: ForecastKpiProps) => (
  <div
    data-slot="token-forecast-kpi"
    className="grid grid-cols-1 gap-2 @min-[26rem]/tkf:grid-cols-3"
  >
    <div className="rounded-xl bg-muted/55 px-3 py-2.5">
      <p className="m-0 text-[11px] text-muted-foreground">{labels.used}</p>
      <p className="m-0 mt-1 flex items-baseline gap-1">
        <strong className="text-lg font-semibold text-foreground">{format(geo.usedNow)}</strong>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </p>
    </div>
    <div className="rounded-xl bg-muted/55 px-3 py-2.5">
      <p className="m-0 text-[11px] text-muted-foreground">{labels.forecast}</p>
      <p className="m-0 mt-1 flex flex-wrap items-baseline gap-1.5">
        <strong className="text-lg font-semibold text-foreground">{format(geo.forecastEnd)}</strong>
        <span className="text-xs text-muted-foreground">{unit}</span>
        <span className="inline-flex items-center gap-1 rounded bg-(--ui-context-tools)/18 px-1.5 py-0.5 text-[11px] font-medium text-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-(--ui-context-tools)" />
          <span>{formatSignedPct(geo.forecastDeltaPct)}</span>
        </span>
      </p>
    </div>
    {geo.sinceLastEventPct !== null && geo.lastEventLabel && (
      <div className="rounded-xl bg-muted/55 px-3 py-2.5">
        <p className="m-0 truncate text-[11px] text-muted-foreground">
          {labels.sinceEvent(geo.lastEventLabel)}
        </p>
        <p
          className={cn("m-0 mt-1 flex items-center gap-1.5 text-lg font-semibold text-foreground")}
        >
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-(--ui-context-user)"
          />
          <span>{formatSignedPct(geo.sinceLastEventPct)}</span>
        </p>
      </div>
    )}
  </div>
);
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

interface ForecastGeometry {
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

const CHART_W = 500;
const CHART_H = 220;
const PAD_L = 36;
const PAD_R = 14;
const PAD_T = 34;
const PAD_B = 26;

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
const EASE = [0.22, 1, 0.36, 1] as const;

const ForecastHeader = ({
  titleId,
  title,
  periodGroupLabel,
  periods,
  activePeriod,
  onPeriodChange,
}: {
  titleId: string;
  title: ReactNode;
  periodGroupLabel: string;
  periods?: readonly ForecastPeriodOption[];
  activePeriod: string;
  onPeriodChange: (id: string) => void;
}) => (
  <div
    data-slot="token-forecast-header"
    className="flex flex-wrap items-center justify-between gap-2 group-data-[surface=classic]/tkf:px-2.5 group-data-[surface=classic]/tkf:pt-1.5"
  >
    <p id={titleId} className="m-0 text-base font-medium text-foreground">
      {title}
    </p>
    {periods && periods.length > 1 && (
      <fieldset
        aria-label={periodGroupLabel}
        data-slot="token-forecast-periods"
        className="m-0 inline-flex items-center gap-1 border-0 p-0"
      >
        {periods.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === activePeriod}
            data-active={p.id === activePeriod}
            onClick={() => onPeriodChange(p.id)}
            className={tkfSwitchBtn}
          >
            {p.label}
          </button>
        ))}
      </fieldset>
    )}
  </div>
);

const EventTooltip = ({ geo, ev }: { geo: ForecastGeometry; ev: ForecastEvent }) => {
  const c = geo.coords[ev.at];
  const base = c?.point.value ?? 0;
  const growth = base > 0 ? Math.round(((geo.usedNow - base) / base) * 100) : null;
  const xPct = c ? (c.x / CHART_W) * 100 : 50;
  return (
    <div
      data-slot="token-forecast-tooltip"
      style={{
        left: `${Math.max(8, Math.min(92, xPct))}%`,
        transform: xPct > 58 ? "translateX(-100%)" : "translateX(0%)",
      }}
      className="pointer-events-none absolute top-8 z-20 min-w-36 rounded-xl border border-border/80 bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
    >
      <p className="m-0 font-semibold text-foreground">{ev.label}</p>
      <p className="m-0 mt-0.5 text-muted-foreground">
        {c?.point.label}
        {growth !== null && <strong className="ms-1.5 text-foreground">+{growth}%</strong>}
      </p>
    </div>
  );
};

const PointBandsLegend = ({
  mid,
  low,
  high,
  format,
  labels,
}: {
  mid: number;
  low: number;
  high: number;
  format: (n: number) => string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
}) => {
  const pLo = Math.max(0, mid - (mid - low) * 2);
  const pHi = mid + (high - mid) * 2;
  return (
    <div className="mt-1.5 grid gap-1 border-t border-border/70 pt-1.5 text-[11px] whitespace-nowrap text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-[2px] bg-(--ui-context-file)/55" />
        <span>
          {labels.likely}：{format(low)} – {format(high)}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2 rounded-[2px] bg-(--ui-context-user)/35" />
        <span>
          {labels.possible}：{format(pLo)} – {format(pHi)}
        </span>
      </span>
    </div>
  );
};

const PointTooltip = ({
  geo,
  idx,
  format,
  unit,
  labels,
}: {
  geo: ForecastGeometry;
  idx: number;
  format: (n: number) => string;
  unit: string;
  labels: Pick<TokenForecastLabels, "likely" | "possible">;
}) => {
  const coord = geo.coords[idx];
  const pt = coord?.point;
  if (!pt || !coord) return null;
  const mid = pt.forecast ?? pt.value ?? 0;
  const showBands = idx > geo.nowIdx && pt.low !== undefined && pt.high !== undefined;
  const xPct = (coord.x / CHART_W) * 100;

  return (
    <div
      data-slot="token-forecast-tooltip"
      style={{
        left: `${Math.max(6, Math.min(94, xPct))}%`,
        transform: xPct > 56 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
      }}
      className="pointer-events-none absolute top-9 z-20 min-w-40 rounded-xl border border-border/80 bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
    >
      <p className="m-0 font-semibold text-foreground">
        {pt.label} · {format(mid)} {unit}
      </p>
      {showBands && (
        <PointBandsLegend mid={mid} low={pt.low!} high={pt.high!} format={format} labels={labels} />
      )}
    </div>
  );
};

const ForecastAreaFill = ({
  geo,
  gradId,
  stripeId,
  fanMaskId,
  animKey,
  reducedMotion,
}: {
  geo: ForecastGeometry;
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    {geo.baseAreaPath && (
      <g>
        <path d={geo.baseAreaPath} fill={`url(#${gradId})`} />
        <path d={geo.baseAreaPath} fill={`url(#${stripeId})`} />
      </g>
    )}
    {geo.accentAreaPath && (
      <g>
        <path d={geo.accentAreaPath} fill={`url(#${gradId})`} />
        <path d={geo.accentAreaPath} fill={`url(#${stripeId})`} />
      </g>
    )}
    <motion.g
      key={`fans-${animKey}`}
      mask={`url(#${fanMaskId})`}
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.55, delay: 0.25 }}
    >
      {geo.possibleFanPath && (
        <path d={geo.possibleFanPath} fill="var(--ui-context-user)" fillOpacity="0.11" />
      )}
      {geo.likelyFanPath && (
        <path d={geo.likelyFanPath} fill="var(--ui-context-file)" fillOpacity="0.2" />
      )}
    </motion.g>
  </>
);

const AnimatedStroke = ({
  pathKey,
  d,
  stroke,
  width,
  dashed,
  delay,
  reducedMotion,
}: {
  pathKey: string;
  d: string;
  stroke: string;
  width: number;
  dashed?: boolean;
  delay: number;
  reducedMotion: boolean;
}) => (
  <>
    {!dashed && <path d={d} fill="none" stroke="var(--ui-card)" strokeWidth="5" />}
    <motion.path
      key={pathKey}
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeDasharray={dashed ? "4 3" : undefined}
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.65, delay, ease: EASE }}
    />
  </>
);

const ForecastSvgPaths = (p: {
  geo: ForecastGeometry;
  gradId: string;
  stripeId: string;
  fanMaskId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    <ForecastAreaFill {...p} />
    {p.geo.baseHistPath && (
      <AnimatedStroke
        pathKey={`base-${p.animKey}`}
        d={p.geo.baseHistPath}
        stroke="var(--ui-muted-foreground)"
        width={2}
        delay={0}
        reducedMotion={p.reducedMotion}
      />
    )}
    {p.geo.accentHistPath && (
      <AnimatedStroke
        pathKey={`acc-${p.animKey}`}
        d={p.geo.accentHistPath}
        stroke="var(--ui-context-user)"
        width={2}
        delay={0.3}
        reducedMotion={p.reducedMotion}
      />
    )}
    {p.geo.forecastLinePath && (
      <AnimatedStroke
        pathKey={`fc-${p.animKey}`}
        d={p.geo.forecastLinePath}
        stroke="var(--ui-context-file)"
        width={1.6}
        dashed
        delay={0.45}
        reducedMotion={p.reducedMotion}
      />
    )}
  </>
);

const ForecastEventPins = ({
  geo,
  events,
  onHover,
  onSelect,
}: {
  geo: ForecastGeometry;
  events: readonly ForecastEvent[];
  onHover: (ev: ForecastEvent) => void;
  onSelect?: (ev: ForecastEvent) => void;
}) => (
  <>
    {events.map((ev) => {
      const c = geo.coords[ev.at];
      if (!c) return null;
      return (
        <button
          key={`${ev.at}-${ev.label}`}
          type="button"
          data-slot="token-forecast-event-pin"
          aria-label={ev.label}
          onMouseEnter={() => onHover(ev)}
          onFocus={() => onHover(ev)}
          onClick={() => onSelect?.(ev)}
          style={{ left: `${(c.x / CHART_W) * 100}%` }}
          className="absolute top-0 z-10 inline-flex size-6 -translate-x-1/2 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground shadow-xs transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring group-data-[surface=classic]/tkf:rounded-full"
        >
          {ev.logo ?? <Sparkles className="size-3.5 text-(--ui-context-user)" aria-hidden="true" />}
        </button>
      );
    })}
  </>
);
const EMPTY_EVENTS: ForecastEvent[] = [];

function stripTokenForecastProps<TSource>(props: TokenForecastProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    periods: _pr,
    period: _p,
    defaultPeriod: _dp,
    onPeriodChange: _op,
    onEventSelect: _oe,
    unit: _un,
    formatValue: _fv,
    labels: _lb,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function usePeriodState({
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
}: Pick<TokenForecastBaseProps, "periods" | "period" | "defaultPeriod" | "onPeriodChange">) {
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const handlePeriod = (id: string) => {
    if (period === undefined) setInnerPeriod(id);
    onPeriodChange?.(id);
  };
  return { activePeriod: period ?? innerPeriod, handlePeriod };
}

function ForecastContent({
  data,
  unit,
  format,
  labels,
  onEventSelect,
}: {
  data: TokenForecastData;
  unit: string;
  format: (n: number) => string;
  labels: TokenForecastLabels;
  onEventSelect?: (ev: ForecastEvent) => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredEvent, setHoveredEvent] = useState<ForecastEvent | null>(null);
  const events = data.events ?? EMPTY_EVENTS;
  const geo = useMemo(() => buildForecastGeometry(data.points, events), [data.points, events]);

  return (
    <>
      <ForecastSvgChart
        geo={geo}
        events={events}
        hoveredIdx={hoveredIdx}
        hoveredEvent={hoveredEvent}
        format={format}
        unit={unit}
        labels={labels}
        onHoverIdx={setHoveredIdx}
        onHoverEvent={setHoveredEvent}
        onSelectEvent={onEventSelect}
      />
      <ForecastKpiStrip geo={geo} labels={labels} unit={unit} format={format} />
    </>
  );
}

function ForecastDataRegion({
  props,
  data,
  status,
  labels,
  format,
}: {
  props: TokenForecastBaseProps;
  data: TokenForecastData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
  labels: TokenForecastLabels;
  format: (n: number) => string;
}) {
  return (
    <div data-slot="token-forecast-body" className={tkfInnerCard}>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {data && (
          <ForecastContent
            data={data}
            unit={props.unit ?? "tokens"}
            format={format}
            labels={labels}
            onEventSelect={props.onEventSelect}
          />
        )}
      </DataState>
    </div>
  );
}

export function TokenForecast<TSource = TokenForecastData>(props: TokenForecastProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.points.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOKEN_FORECAST_LABELS, ...props.labels }),
    [props.labels],
  );
  const { activePeriod, handlePeriod } = usePeriodState(props);
  const titleId = useId();
  const format = props.formatValue ?? defaultForecastFormat;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="token-forecast"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(tkfRoot, props.className)}
      {...stripTokenForecastProps(props)}
    >
      <ForecastHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        periodGroupLabel={labels.periodGroup}
        periods={props.periods}
        activePeriod={activePeriod}
        onPeriodChange={handlePeriod}
      />
      <ForecastDataRegion
        props={props}
        data={data}
        status={status}
        labels={labels}
        format={format}
      />
    </article>
  );
}
