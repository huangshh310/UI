"use client";

import { motion } from "motion/react";
import { useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import {
  buildActiveRows,
  buildSeriesPaths,
  computeNiceMax,
  getIndexXPercent,
  resolveIndexFromPointer,
  resolveNextKeyIndex,
  type KpiActiveRow,
  type KpiSeriesPath,
} from "./kpi-chart.a-math.js";
import type { KpiSeries } from "./kpi-chart.types.js";
import {
  kcActiveDot,
  kcGridLine,
  kcGuideLine,
  kcPlotArea,
  kcTooltip,
} from "./kpi-chart.variants.js";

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

export interface KpiChartPlotProps {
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

export function KpiChartPlot(plot: KpiChartPlotProps) {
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
