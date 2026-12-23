"use client";

import { useMemo, useState } from "react";
import {
  computeAgentUsageChart,
  resolveUsageInitialFocus,
} from "./agent-usage-screen.a-chart-model.js";
import { formatAgentUsageCurrency } from "./agent-usage-screen.a-model.js";
import { AgentUsageSvgFigure } from "./agent-usage-screen.b-svg.js";
import type {
  AgentUsageDailyPoint,
  AgentUsageForecastHealth,
  AgentUsageScreenLabels,
} from "./agent-usage-screen.types.js";
import { agentUsageCardClass, agentUsageDayPillVariants } from "./agent-usage-screen.variants.js";

const AgentUsageChartLegend = ({
  labels,
  overBudget,
}: {
  labels: AgentUsageScreenLabels;
  overBudget: boolean;
}) => {
  const dashBorder = overBudget ? "border-destructive" : "border-warning";
  return (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="inline-block h-2 w-4 rounded-full bg-primary" />
        <span>{labels.chartLegendActual}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={`inline-block h-0.5 w-4 border-t-2 border-dashed ${dashBorder}`}
        />
        <span>{labels.chartLegendProjected}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={`inline-block h-0.5 w-4 border-t-2 border-dashed ${dashBorder}`}
        />
        <span>{labels.chartLegendBudget}</span>
      </span>
    </div>
  );
};

interface AgentUsageChartHeadProps {
  activePoint: AgentUsageDailyPoint | null;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentUsageChartHead = (props: AgentUsageChartHeadProps) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.chartHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.chartSubtitle}</p>
    </div>
    {props.activePoint && (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-[5px] bg-secondary/75 px-2.5 py-1 font-mono text-[11px] text-foreground tabular-nums">
        <span>
          {props.labels.chartFocusedDayLabel(
            props.activePoint.dateLabel,
            formatAgentUsageCurrency(
              props.activePoint.dailySpend,
              props.currencySymbol,
              props.formatValue,
            ),
            formatAgentUsageCurrency(
              props.activePoint.cumulativeSpend,
              props.currencySymbol,
              props.formatValue,
            ),
          )}
        </span>
        {props.activePoint.isProjected && (
          <span className="rounded-[5px] bg-warning/16 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
            {props.labels.chartProjectedTag}
          </span>
        )}
      </div>
    )}
  </div>
);

export interface AgentUsageChartSectionProps {
  dailySeries: readonly AgentUsageDailyPoint[];
  budgetLimit: number;
  currencySymbol: string;
  forecastHealth: AgentUsageForecastHealth;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

export const AgentUsageChartSection = (props: AgentUsageChartSectionProps) => {
  const [focusedId, setFocusedId] = useState(() => resolveUsageInitialFocus(props.dailySeries));
  const geo = useMemo(
    () => computeAgentUsageChart(props.dailySeries, props.budgetLimit),
    [props.budgetLimit, props.dailySeries],
  );
  const activePoint =
    props.dailySeries.find((item) => item.id === focusedId) ??
    props.dailySeries[props.dailySeries.length - 1] ??
    null;
  const overBudget = props.forecastHealth === "over";
  const baselineTag = props.labels.chartBaselineTag(
    formatAgentUsageCurrency(props.budgetLimit, props.currencySymbol, props.formatValue),
  );

  return (
    <section data-slot="agent-usage-chart" className={agentUsageCardClass}>
      <AgentUsageChartHead
        activePoint={activePoint}
        currencySymbol={props.currencySymbol}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <AgentUsageChartLegend labels={props.labels} overBudget={overBudget} />
      <AgentUsageSvgFigure
        geo={geo}
        ariaLabel={props.labels.chartAriaLabel}
        baselineTag={baselineTag}
        currencySymbol={props.currencySymbol}
        focusedPointId={activePoint?.id}
        overBudget={overBudget}
        formatValue={props.formatValue}
      />
      <div className="flex flex-wrap gap-1.5">
        {props.dailySeries.map((pt) => (
          <button
            key={pt.id}
            type="button"
            aria-pressed={activePoint?.id === pt.id}
            onClick={() => setFocusedId(pt.id)}
            className={agentUsageDayPillVariants({ active: activePoint?.id === pt.id })}
          >
            {pt.dateLabel}
          </button>
        ))}
      </div>
    </section>
  );
};
