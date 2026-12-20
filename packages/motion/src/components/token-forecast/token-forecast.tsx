"use client";

/** TokenForecast：展示智能体每周 Token 消耗走势、模型接入里程碑事件节点与双层置信扇形预测。 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { ForecastSvgChart } from "./token-forecast.chart.js";
import { ForecastKpiStrip } from "./token-forecast.kpi.js";
import {
  buildForecastGeometry,
  DEFAULT_TOKEN_FORECAST_LABELS,
  defaultForecastFormat,
} from "./token-forecast.model.js";
import { ForecastHeader } from "./token-forecast.parts.js";
import type {
  ForecastEvent,
  TokenForecastBaseProps,
  TokenForecastData,
  TokenForecastLabels,
  TokenForecastProps,
} from "./token-forecast.types.js";
import { tkfInnerCard, tkfRoot } from "./token-forecast.variants.js";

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
