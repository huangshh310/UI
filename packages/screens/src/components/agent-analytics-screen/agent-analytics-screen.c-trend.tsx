"use client";

import { useMemo, useState } from "react";
import {
  AGENT_ANALYTICS_CHART_H,
  AGENT_ANALYTICS_CHART_W,
  AGENT_ANALYTICS_PAD_L,
  AGENT_ANALYTICS_PAD_R,
  computeAgentAnalyticsChart,
  formatAgentAnalyticsTokens,
  readBucketModelTokens,
  resolveAgentAnalyticsTone,
  type AgentAnalyticsChartGeometry,
  type AgentAnalyticsSeriesGeometry,
} from "./agent-analytics-screen.a-model.js";
import type {
  AgentAnalyticsModelItem,
  AgentAnalyticsScreenLabels,
  AgentAnalyticsTrendBucket,
} from "./agent-analytics-screen.types.js";
import {
  agentAnalyticsCardClass,
  agentAnalyticsGhostBtnClass,
  agentAnalyticsLegendBtnVariants,
  agentAnalyticsTickBtnVariants,
  agentAnalyticsToneDotVariants,
} from "./agent-analytics-screen.variants.js";

const AgentAnalyticsChartGrid = ({
  ticks,
  xLabels,
  formatValue,
}: {
  ticks: AgentAnalyticsChartGeometry["ticks"];
  xLabels: AgentAnalyticsChartGeometry["xLabels"];
  formatValue?: (val: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={AGENT_ANALYTICS_PAD_L}
          x2={AGENT_ANALYTICS_CHART_W - AGENT_ANALYTICS_PAD_R}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.6}
          strokeWidth={1}
        />
        <text
          x={AGENT_ANALYTICS_PAD_L - 8}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatAgentAnalyticsTokens(tick.value, formatValue)}
        </text>
      </g>
    ))}
    {xLabels.map((item) => (
      <text
        key={item.id}
        x={item.x}
        y={AGENT_ANALYTICS_CHART_H - 8}
        textAnchor="middle"
        fill="var(--ui-muted-foreground)"
        fontSize={10}
      >
        {item.label}
      </text>
    ))}
  </>
);

const AgentAnalyticsSeriesPath = ({
  item,
  focusedBucketId,
  activeModelId,
}: {
  item: AgentAnalyticsSeriesGeometry;
  focusedBucketId?: string;
  activeModelId: string | null;
}) => {
  const isHighlighted = activeModelId === item.modelId;
  const isDimmed = activeModelId !== null && !isHighlighted;
  return (
    <g
      data-slot="agent-analytics-series"
      data-model-id={item.modelId}
      opacity={isDimmed ? 0.24 : 1}
    >
      {item.path && (
        <path
          d={item.path}
          fill="none"
          stroke={item.stroke}
          strokeWidth={isHighlighted ? 2.75 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {item.points.map((pt) => {
        const focused = pt.bucketId === focusedBucketId;
        return (
          <circle
            key={`${item.modelId}-${pt.bucketId}`}
            cx={pt.x}
            cy={pt.y}
            r={focused ? 4.5 : 3}
            fill={focused ? item.stroke : "var(--ui-card)"}
            stroke={item.stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </g>
  );
};

const AgentAnalyticsLegendBar = (p: {
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  onToggleModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
    <legend className="sr-only">{p.labels.legendAriaLabel}</legend>
    {p.models.map((model, index) => {
      const isSelected = p.activeModelId === model.id;
      const state = isSelected ? "active" : p.activeModelId ? "dimmed" : "normal";
      const tone = resolveAgentAnalyticsTone(model.tone, index);
      return (
        <button
          key={model.id}
          type="button"
          aria-pressed={isSelected}
          aria-label={p.labels.toggleSeriesAriaLabel(model.name)}
          onClick={() => p.onToggleModel(model)}
          className={agentAnalyticsLegendBtnVariants({ state })}
        >
          <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
          <span>{model.name}</span>
        </button>
      );
    })}
    {p.activeModelId && (
      <button type="button" onClick={p.onClearFilter} className={agentAnalyticsGhostBtnClass}>
        {p.labels.allModelsAction}
      </button>
    )}
  </fieldset>
);

const AgentAnalyticsBucketReadout = (p: {
  bucket: AgentAnalyticsTrendBucket;
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const visible = p.activeModelId
    ? p.models.filter((item) => item.id === p.activeModelId)
    : p.models;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/45 px-2.5 py-1 text-[11.5px] shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
      <span className="font-medium text-muted-foreground">
        {p.labels.focusedBucketPrefix} {p.bucket.label}
      </span>
      {visible.map((model, index) => {
        const tone = resolveAgentAnalyticsTone(model.tone, index);
        const tokens = readBucketModelTokens(p.bucket, model.id);
        return (
          <span
            key={model.id}
            className="inline-flex items-center gap-1.5 font-mono text-foreground"
          >
            <span aria-hidden="true" className={agentAnalyticsToneDotVariants({ tone })} />
            <span>{model.name}</span>
            <span className="font-semibold">
              {formatAgentAnalyticsTokens(tokens, p.formatValue)}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const AgentAnalyticsSvgFigure = (p: {
  geo: AgentAnalyticsChartGeometry;
  ariaLabel: string;
  focusedBucketId?: string;
  activeModelId: string | null;
  formatValue?: (val: number) => string;
}) => (
  <figure aria-label={p.ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${AGENT_ANALYTICS_CHART_W} ${AGENT_ANALYTICS_CHART_H}`}
      className="h-56 w-full overflow-visible"
    >
      <AgentAnalyticsChartGrid
        ticks={p.geo.ticks}
        xLabels={p.geo.xLabels}
        formatValue={p.formatValue}
      />
      {p.geo.series.map((item) => (
        <AgentAnalyticsSeriesPath
          key={item.modelId}
          item={item}
          focusedBucketId={p.focusedBucketId}
          activeModelId={p.activeModelId}
        />
      ))}
    </svg>
  </figure>
);

const AgentAnalyticsBucketPills = (p: {
  trend: readonly AgentAnalyticsTrendBucket[];
  activeBucketId?: string;
  onSelectBucket: (bucketId: string) => void;
}) => (
  <div className="flex flex-wrap gap-1.5">
    {p.trend.map((bucket) => (
      <button
        key={bucket.id}
        type="button"
        aria-pressed={p.activeBucketId === bucket.id}
        onClick={() => p.onSelectBucket(bucket.id)}
        className={agentAnalyticsTickBtnVariants({ active: p.activeBucketId === bucket.id })}
      >
        {bucket.label}
      </button>
    ))}
  </div>
);

export interface AgentAnalyticsTrendChartProps {
  trend: readonly AgentAnalyticsTrendBucket[];
  models: readonly AgentAnalyticsModelItem[];
  activeModelId: string | null;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleModel: (model: AgentAnalyticsModelItem) => void;
  onClearFilter: () => void;
}

export const AgentAnalyticsTrendChart = (props: AgentAnalyticsTrendChartProps) => {
  const [focusedBucketId, setFocusedBucketId] = useState(
    props.trend[props.trend.length - 1]?.id ?? "",
  );
  const geo = useMemo(
    () => computeAgentAnalyticsChart(props.trend, props.models),
    [props.models, props.trend],
  );
  const activeBucket =
    props.trend.find((item) => item.id === focusedBucketId) ??
    props.trend[props.trend.length - 1] ??
    null;

  return (
    <section data-slot="agent-analytics-trend" className={agentAnalyticsCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[13px] font-semibold text-foreground">
            {props.labels.trendHeading}
          </h2>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.trendSubtitle}</p>
        </div>
        {activeBucket && <AgentAnalyticsBucketReadout bucket={activeBucket} {...props} />}
      </div>
      <AgentAnalyticsLegendBar {...props} />
      <AgentAnalyticsSvgFigure
        geo={geo}
        ariaLabel={props.labels.trendChartAriaLabel}
        focusedBucketId={activeBucket?.id}
        activeModelId={props.activeModelId}
        formatValue={props.formatValue}
      />
      <AgentAnalyticsBucketPills
        trend={props.trend}
        activeBucketId={activeBucket?.id}
        onSelectBucket={setFocusedBucketId}
      />
    </section>
  );
};
