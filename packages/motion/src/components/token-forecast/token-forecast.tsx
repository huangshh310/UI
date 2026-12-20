"use client";

/** TokenForecast：展示智能体每周 Token 消耗走势、模型接入里程碑事件节点与双层置信扇形预测。 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { ForecastSvgChart } from "./token-forecast.chart.js";
import { ForecastKpiStrip } from "./token-forecast.kpi.js";
import { buildForecastGeometry, defaultForecastFormat } from "./token-forecast.model.js";
import { ForecastHeader } from "./token-forecast.parts.js";
import type { ForecastEvent, TokenForecastProps } from "./token-forecast.types.js";
import { tkfInnerCard, tkfRoot } from "./token-forecast.variants.js";

const EMPTY_EVENTS: ForecastEvent[] = [];

function stripTokenForecastProps(props: TokenForecastProps) {
  const {
    title: _t,
    points: _pt,
    events: _ev,
    periods: _pr,
    period: _p,
    onPeriodChange: _op,
    usedLabel: _ul,
    forecastLabel: _fl,
    likelyLabel: _ll,
    possibleLabel: _pl,
    unit: _un,
    format: _fm,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function resolveForecastLabels({
  unit = "tokens",
  usedLabel = "本周用量",
  forecastLabel = "年底预测",
  likelyLabel = "大概率区间",
  possibleLabel = "可能区间",
}: TokenForecastProps) {
  return { unit, usedLabel, forecastLabel, likelyLabel, possibleLabel };
}

function resolveForecastDefaults(props: TokenForecastProps) {
  return {
    ...resolveForecastLabels(props),
    surface: props.surface ?? "clean",
    events: props.events ?? EMPTY_EVENTS,
    format: props.format ?? defaultForecastFormat,
    initialPeriod: props.periods?.[0]?.id ?? "",
  };
}

function useForecastState(props: TokenForecastProps) {
  const cfg = resolveForecastDefaults(props);
  const [innerPeriod, setInnerPeriod] = useState(cfg.initialPeriod);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredEvent, setHoveredEvent] = useState<ForecastEvent | null>(null);
  const geo = useMemo(
    () => buildForecastGeometry(props.points, cfg.events),
    [props.points, cfg.events],
  );
  const handlePeriod = (id: string) => {
    if (props.period === undefined) setInnerPeriod(id);
    props.onPeriodChange?.(id);
  };
  return {
    cfg,
    innerPeriod,
    hoveredIdx,
    setHoveredIdx,
    hoveredEvent,
    setHoveredEvent,
    geo,
    handlePeriod,
  };
}

export function TokenForecast(props: TokenForecastProps) {
  const s = useForecastState(props);
  return (
    <article
      aria-label={props.title}
      data-slot="token-forecast"
      data-surface={s.cfg.surface}
      className={cn(tkfRoot, props.className)}
      {...stripTokenForecastProps(props)}
    >
      <ForecastHeader
        title={props.title}
        periods={props.periods}
        activePeriod={props.period ?? s.innerPeriod}
        onPeriodChange={s.handlePeriod}
      />
      <div className={tkfInnerCard}>
        <ForecastSvgChart
          geo={s.geo}
          events={s.cfg.events}
          hoveredIdx={s.hoveredIdx}
          hoveredEvent={s.hoveredEvent}
          format={s.cfg.format}
          unit={s.cfg.unit}
          likelyLabel={s.cfg.likelyLabel}
          possibleLabel={s.cfg.possibleLabel}
          onHoverIdx={s.setHoveredIdx}
          onHoverEvent={s.setHoveredEvent}
        />
        <ForecastKpiStrip
          geo={s.geo}
          usedLabel={s.cfg.usedLabel}
          forecastLabel={s.cfg.forecastLabel}
          unit={s.cfg.unit}
          format={s.cfg.format}
        />
      </div>
    </article>
  );
}
