// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const kcRoot = [
  "group/kc @container/kc relative box-border grid grid-cols-1 min-w-0 w-full max-w-[460px] overflow-visible font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-xs)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1.5 data-[surface=classic]:shadow-[var(--ui-shadow-sm)]",
].join(" ");

export const kcInner = [
  "grid grid-cols-1 min-w-0 rounded-[inherit] bg-card",
  "group-data-[surface=classic]/kc:rounded-[15px] group-data-[surface=classic]/kc:border group-data-[surface=classic]/kc:border-border/75 group-data-[surface=classic]/kc:shadow-2xs",
].join(" ");

export const kcBody = "grid grid-cols-1 min-w-0 px-4 pt-[14px] pb-3";

export const kcValue =
  "m-0 font-mono text-[24px] leading-[32px] font-semibold tracking-tight text-foreground tabular-nums";

export const kcDeltaPill =
  "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] leading-none font-medium tabular-nums";

export const DELTA_SENTIMENT_CLASSES: Record<KpiDeltaSentiment, string> = {
  positive: "bg-success-soft text-success",
  negative: "bg-destructive-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

export const kcPlotArea = [
  "relative m-0 h-[124px] w-full cursor-crosshair select-none touch-none rounded-sm",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const kcGridLine =
  "pointer-events-none absolute inset-x-0 h-px bg-border/75 group-data-[surface=classic]/kc:bg-transparent group-data-[surface=classic]/kc:border-t group-data-[surface=classic]/kc:border-dashed group-data-[surface=classic]/kc:border-border/85";

export const kcGuideLine =
  "pointer-events-none absolute top-0 bottom-0 w-px -translate-x-1/2 bg-border-strong/75";

export const kcActiveDot =
  "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card";

export const kcTooltip = [
  "pointer-events-none absolute top-1 z-20 min-w-[148px] rounded-[10px] border border-border/85 bg-popover px-2.5 py-2 text-popover-foreground",
  "shadow-[var(--ui-shadow-lg)] transition-[left,right] duration-(--ui-duration-fast)",
].join(" ");

export const kcFooter =
  "border-t border-border/70 px-4 py-[10px] text-xs leading-4 text-muted-foreground";
export type KpiChartSurface = "clean" | "classic";

export type KpiDeltaSentiment = "positive" | "negative" | "neutral";

export interface KpiSeries {
  id?: string;
  label: string;
  color?: string;
  values: readonly number[];
}

export interface KpiChartData {
  title: string;
  value: string;
  delta?: number;
  labels: readonly string[];
  tooltipLabels?: readonly string[];
  series: readonly KpiSeries[];
  footer?: string;
}

export interface KpiChartLabels extends DataStateLabels {
  defaultTitle: string;
  plotAria: (title: string) => string;
}

export interface KpiChartBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  format?: (n: number) => string;
  deltaFormat?: (n: number) => string;
  lowerIsBetter?: boolean;
  activeIndex?: number | null;
  defaultIndex?: number;
  onActiveIndexChange?: (index: number | null) => void;
  surface?: KpiChartSurface;
  labels?: Partial<KpiChartLabels>;
}

export type KpiChartProps<TSource = KpiChartData> = KpiChartBaseProps &
  DataSourceProps<KpiChartData, TSource>;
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

function getSeriesColor(series: KpiSeries, index: number): string {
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

interface KpiSeriesPath {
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

function normalizeIndex(index: number | null | undefined, count: number): number | null {
  if (index === null || index === undefined || count <= 0 || !Number.isFinite(index)) return null;
  return Math.max(0, Math.min(count - 1, Math.trunc(index)));
}

function resolveNextKeyIndex(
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

interface KpiActiveRow {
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

function stripKpiChartProps<TSource>(props: KpiChartProps<TSource>) {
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
const GRID_POSITIONS = [0, 50, 100] as const;

const YAxisTicks = ({ yMax, format }: { yMax: number; format: (n: number) => string }) => (
  <div
    data-slot="kpi-chart-y-axis"
    aria-hidden="true"
    className="flex h-[124px] flex-col justify-between text-right text-[11px] leading-none text-muted-foreground tabular-nums"
  >
    <span>{format(yMax)}</span>
    <span>{format(yMax / 2)}</span>
    <span>{format(0)}</span>
  </div>
);

const XAxisTicks = ({ labels }: { labels: readonly string[] }) => {
  if (labels.length === 0) return null;
  const first = labels[0] ?? "";
  const mid = labels.length >= 3 ? (labels[Math.floor((labels.length - 1) / 2)] ?? "") : "";
  const last = labels.length >= 2 ? (labels[labels.length - 1] ?? "") : "";
  return (
    <div
      data-slot="kpi-chart-x-axis"
      aria-hidden="true"
      className="mt-2 grid grid-cols-3 items-center text-[11px] leading-4 text-muted-foreground"
    >
      <span className="truncate text-left">{first}</span>
      <span className="truncate text-center">{mid}</span>
      <span className="truncate text-right">{last}</span>
    </div>
  );
};

const PlotLinesSvg = (p: { paths: readonly KpiSeriesPath[]; reducedMotion: boolean }) => (
  <motion.div
    className="size-full"
    initial={p.reducedMotion ? false : { clipPath: "inset(-6px 100% -6px -6px)" }}
    animate={{ clipPath: "inset(-6px -6px -6px -6px)" }}
    transition={p.reducedMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
  >
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="block size-full overflow-visible"
      aria-hidden="true"
    >
      {p.paths.map((series) => (
        <path
          key={series.id}
          data-slot="kpi-chart-line"
          data-series={series.id}
          d={series.d}
          fill="none"
          stroke={series.color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  </motion.div>
);

const PlotActiveMarkers = ({ xPct, rows }: { xPct: number; rows: readonly KpiActiveRow[] }) => (
  <div data-slot="kpi-chart-markers" aria-hidden="true">
    <span className={kcGuideLine} style={{ left: `${xPct}%` }} />
    {rows.map((row) => (
      <span
        key={row.id}
        data-slot="kpi-chart-dot"
        className={kcActiveDot}
        style={{ left: `${xPct}%`, top: `${row.yPct}%`, backgroundColor: row.color }}
      />
    ))}
  </div>
);

const PlotTooltipRow = ({ row, format }: { row: KpiActiveRow; format: (n: number) => string }) => (
  <li
    data-slot="kpi-chart-tooltip-row"
    data-series={row.id}
    className="flex items-center gap-2 text-[11px] leading-4"
  >
    <span
      className="size-2 shrink-0 rounded-[2px]"
      style={{ backgroundColor: row.color }}
      aria-hidden="true"
    />
    <span className="truncate text-popover-foreground">{row.label}</span>
    <span className="ml-auto pl-2 font-medium text-popover-foreground tabular-nums">
      {format(row.value)}
    </span>
  </li>
);

const PlotTooltip = (p: {
  heading: string;
  rows: readonly KpiActiveRow[];
  xPct: number;
  format: (n: number) => string;
}) => {
  const side = p.xPct > 62 ? "left" : "right";
  const style =
    side === "left"
      ? { right: `calc(${100 - p.xPct}% + 10px)` }
      : { left: `calc(${p.xPct}% + 10px)` };
  return (
    <output
      aria-live="polite"
      data-slot="kpi-chart-tooltip"
      data-side={side}
      className={kcTooltip}
      style={style}
    >
      <div
        data-slot="kpi-chart-tooltip-label"
        className="mb-1.5 border-b border-border/70 pb-1.5 text-[11px] leading-4 font-medium text-muted-foreground"
      >
        {p.heading}
      </div>
      <ul className="m-0 grid list-none gap-1 p-0">
        {p.rows.map((row) => (
          <PlotTooltipRow key={row.id} row={row} format={p.format} />
        ))}
      </ul>
    </output>
  );
};

interface KpiChartPlotProps {
  labels: readonly string[];
  tooltipLabels?: readonly string[];
  series: readonly KpiSeries[];
  activeIndex: number | null;
  restIndex: number | null;
  plotAria: string;
  format: (n: number) => string;
  reducedMotion: boolean;
  onActiveIndexChange: (index: number | null) => void;
}

interface PlotFigureProps {
  plot: KpiChartPlotProps;
  paths: readonly KpiSeriesPath[];
  activeRows: readonly KpiActiveRow[];
  xPct: number;
  heading: string;
}

const PlotFigure = ({ plot, paths, activeRows, xPct, heading }: PlotFigureProps) => {
  const plotRef = useRef<HTMLElement>(null);
  const count = plot.labels.length;
  const updatePointer = (event: PointerEvent<HTMLElement>) => {
    const node = plotRef.current;
    if (!node) return;
    plot.onActiveIndexChange(
      resolveIndexFromPointer(event.clientX, node.getBoundingClientRect(), count),
    );
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const next = resolveNextKeyIndex(event.key, plot.activeIndex, count);
    if (next === undefined) return;
    event.preventDefault();
    plot.onActiveIndexChange(next);
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 绘图区通过指针与方向键漫游数据点
    <figure
      ref={plotRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 允许键盘聚焦绘图区浏览各时间点数值
      tabIndex={0}
      aria-label={plot.plotAria}
      data-slot="kpi-chart-plot"
      className={kcPlotArea}
      onPointerMove={updatePointer}
      onPointerDown={updatePointer}
      onPointerLeave={() => plot.onActiveIndexChange(plot.restIndex)}
      onKeyDown={handleKeyDown}
    >
      <div data-slot="kpi-chart-grid" aria-hidden="true">
        {GRID_POSITIONS.map((topPct) => (
          <span key={topPct} className={kcGridLine} style={{ top: `${topPct}%` }} />
        ))}
      </div>
      <PlotLinesSvg paths={paths} reducedMotion={plot.reducedMotion} />
      {plot.activeIndex !== null && (
        <>
          <PlotActiveMarkers xPct={xPct} rows={activeRows} />
          <PlotTooltip heading={heading} rows={activeRows} xPct={xPct} format={plot.format} />
        </>
      )}
    </figure>
  );
};

function KpiChartPlot(plot: KpiChartPlotProps) {
  const count = plot.labels.length;
  const yMax = useMemo(() => computeNiceMax(plot.series), [plot.series]);
  const paths = useMemo(
    () => buildSeriesPaths(plot.series, count, yMax),
    [plot.series, count, yMax],
  );
  const activeRows = useMemo(
    () => (plot.activeIndex !== null ? buildActiveRows(plot.series, plot.activeIndex, yMax) : []),
    [plot.series, plot.activeIndex, yMax],
  );
  const xPct = plot.activeIndex !== null ? getIndexXPercent(plot.activeIndex, count) : 0;
  const heading =
    plot.activeIndex !== null
      ? (plot.tooltipLabels?.[plot.activeIndex] ?? plot.labels[plot.activeIndex] ?? "")
      : "";
  return (
    <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5">
      <YAxisTicks yMax={yMax} format={plot.format} />
      <PlotFigure plot={plot} paths={paths} activeRows={activeRows} xPct={xPct} heading={heading} />
      <span aria-hidden="true" />
      <XAxisTicks labels={plot.labels} />
    </div>
  );
}
function useActiveIndexState(
  controlled: number | null | undefined,
  defaultIndex: number | undefined,
  count: number,
  onChange?: (index: number | null) => void,
) {
  const restIndex = normalizeIndex(defaultIndex, count);
  const [innerIndex, setInnerIndex] = useState<number | null>(restIndex);
  const isControlled = controlled !== undefined;
  const activeIndex = normalizeIndex(isControlled ? controlled : innerIndex, count);

  const setActiveIndex = (next: number | null) => {
    const normalized = normalizeIndex(next, count);
    if (normalized === activeIndex) return;
    if (!isControlled) setInnerIndex(normalized);
    onChange?.(normalized);
  };

  return { activeIndex, restIndex, setActiveIndex };
}

interface KpiChartHeaderProps {
  titleId: string;
  title: ReactNode;
  value: string;
  delta?: number;
  deltaText?: string;
  lowerIsBetter: boolean;
}

const KpiChartHeader = ({
  titleId,
  title,
  value,
  delta,
  deltaText,
  lowerIsBetter,
}: KpiChartHeaderProps) => {
  const sentiment = delta !== undefined ? resolveDeltaSentiment(delta, lowerIsBetter) : "neutral";
  return (
    <div data-slot="kpi-chart-header" className="grid min-w-0 gap-1">
      <p
        id={titleId}
        data-slot="kpi-chart-title"
        className="m-0 truncate text-[13px] leading-5 font-medium text-card-foreground"
      >
        {title}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <p data-slot="kpi-chart-value" className={kcValue}>
          {value}
        </p>
        {deltaText !== undefined && (
          <span
            data-slot="kpi-chart-delta"
            data-sentiment={sentiment}
            className={cn(kcDeltaPill, DELTA_SENTIMENT_CLASSES[sentiment])}
          >
            {deltaText}
          </span>
        )}
      </div>
    </div>
  );
};

interface KpiChartEmptyShellProps {
  props: KpiChartBaseProps;
  status: DataStatus;
  titleId: string;
  labels: KpiChartLabels;
}

const KpiChartEmptyShell = ({ props, status, titleId, labels }: KpiChartEmptyShellProps) => (
  <div className={kcBody}>
    <p
      id={titleId}
      data-slot="kpi-chart-title"
      className="m-0 mb-2 truncate text-[13px] leading-5 font-medium text-card-foreground"
    >
      {props.title ?? labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
      className="min-h-[172px] p-2"
    />
  </div>
);

interface KpiChartSettledProps {
  settled: KpiChartData;
  props: KpiChartBaseProps;
  titleId: string;
  labels: KpiChartLabels;
  reducedMotion: boolean;
}

const KpiChartFooter = ({ footer }: { footer?: string }) =>
  footer ? (
    <div data-slot="kpi-chart-footer" className={kcFooter}>
      {footer}
    </div>
  ) : null;

const KpiChartSettled = (c: KpiChartSettledProps) => {
  const { settled, props, titleId, labels, reducedMotion } = c;
  const format = props.format ?? formatCompactNumber;
  const title = props.title ?? settled.title;
  const titleText = typeof title === "string" ? title : settled.title;
  const deltaText =
    settled.delta !== undefined
      ? (props.deltaFormat?.(settled.delta) ?? formatDeltaValue(settled.delta, format))
      : undefined;
  const state = useActiveIndexState(
    props.activeIndex,
    props.defaultIndex,
    settled.labels.length,
    props.onActiveIndexChange,
  );
  return (
    <>
      <div className={kcBody}>
        <KpiChartHeader
          titleId={titleId}
          title={title}
          value={settled.value}
          delta={settled.delta}
          deltaText={deltaText}
          lowerIsBetter={Boolean(props.lowerIsBetter)}
        />
        <KpiChartPlot
          labels={settled.labels}
          tooltipLabels={settled.tooltipLabels}
          series={settled.series}
          activeIndex={state.activeIndex}
          restIndex={state.restIndex}
          plotAria={labels.plotAria(titleText)}
          format={format}
          reducedMotion={reducedMotion}
          onActiveIndexChange={state.setActiveIndex}
        />
      </div>
      <KpiChartFooter footer={settled.footer} />
    </>
  );
};

export function KpiChart<TSource = KpiChartData>(props: KpiChartProps<TSource>) {
  const data = useAdaptedData(props);
  const isMissing = !data || data.labels.length === 0 || data.series.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_KPI_CHART_LABELS, ...props.labels }), [props.labels]);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="kpi-chart"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(kcRoot, props.className)}
      {...stripKpiChartProps(props)}
    >
      <div className={kcInner}>
        {settled ? (
          <KpiChartSettled
            settled={settled}
            props={props}
            titleId={titleId}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        ) : (
          <KpiChartEmptyShell props={props} status={status} titleId={titleId} labels={labels} />
        )}
      </div>
    </section>
  );
}
