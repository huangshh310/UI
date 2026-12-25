"use client";

/**
 * TrendChart：面向卡片与看板的轻量趋势图。支持折线、面积、柱状与迷你图形态，
 * 具备同期对比、指针与键盘漫游、多图联动漫游、adapter 适配及加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  computeTrendDomain,
  DEFAULT_TREND_CHART_LABELS,
  defaultTrendFormat,
  pickXTicks,
  resolveKeyIndex,
  resolvePointerIndex,
} from "./trend-chart.a-math.js";
import { TrendPlotVisual } from "./trend-chart.b-svg-bars.js";
import { TrendGridBackdrop, TrendScrubOverlay } from "./trend-chart.c-scrub.js";
import type {
  TrendChartAxis,
  TrendChartBaseProps,
  TrendChartData,
  TrendChartLabels,
  TrendChartProps,
  TrendSeries,
} from "./trend-chart.types.js";
import { tcPlotFrame, tcRoot, tcXAxisRow, tcYAxisCol } from "./trend-chart.variants.js";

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
