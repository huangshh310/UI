"use client";

import { Activity, Calendar, Coins, Cpu, Gauge, TrendingDown, TrendingUp } from "lucide-react";
import { useId, type ReactNode } from "react";
import {
  formatAgentAnalyticsCost,
  formatAgentAnalyticsCount,
  formatAgentAnalyticsDelta,
  formatAgentAnalyticsTokens,
  resolveAgentAnalyticsDirection,
} from "./agent-analytics-screen.a-model.js";
import type {
  AgentAnalyticsPeriodOption,
  AgentAnalyticsScreenLabels,
  AgentAnalyticsSummary,
} from "./agent-analytics-screen.types.js";
import {
  agentAnalyticsDeltaVariants,
  agentAnalyticsHeaderClass,
  agentAnalyticsSelectClass,
} from "./agent-analytics-screen.variants.js";

const AgentAnalyticsPeriodPicker = ({
  periods,
  selectedPeriod,
  label,
  onPeriodChange,
}: {
  periods: readonly AgentAnalyticsPeriodOption[];
  selectedPeriod: string;
  label: string;
  onPeriodChange: (periodId: string) => void;
}) => {
  const selectId = useId();
  if (periods.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
      >
        <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </label>
      <select
        id={selectId}
        value={selectedPeriod}
        onChange={(event) => onPeriodChange(event.target.value)}
        className={agentAnalyticsSelectClass}
      >
        {periods.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const AgentAnalyticsMetricCard = ({
  label,
  valueText,
  delta,
  icon,
}: {
  label: string;
  valueText: string;
  delta?: number;
  icon: ReactNode;
}) => {
  const direction = delta !== undefined ? resolveAgentAnalyticsDirection(delta) : null;
  return (
    <article
      data-slot="agent-analytics-kpi"
      className="box-border flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-background p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        {delta !== undefined && direction && (
          <span className={agentAnalyticsDeltaVariants({ direction })}>
            {direction === "up" && <TrendingUp className="size-3" aria-hidden="true" />}
            {direction === "down" && <TrendingDown className="size-3" aria-hidden="true" />}
            {formatAgentAnalyticsDelta(delta)}
          </span>
        )}
      </div>
      <span className="font-mono text-xl font-semibold text-foreground tabular-nums">
        {valueText}
      </span>
    </article>
  );
};

export interface AgentAnalyticsHeaderProps {
  title?: string;
  subtitle?: string;
  projectName?: string;
  periods: readonly AgentAnalyticsPeriodOption[];
  selectedPeriod: string;
  summary: AgentAnalyticsSummary;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onPeriodChange: (periodId: string) => void;
}

const AgentAnalyticsKpiGrid = ({
  summary,
  labels,
  formatValue,
}: {
  summary: AgentAnalyticsSummary;
  labels: AgentAnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <section className="grid grid-cols-1 gap-3 @[580px]:grid-cols-2 @[980px]:grid-cols-4">
    <AgentAnalyticsMetricCard
      label={labels.totalRunsLabel}
      valueText={formatAgentAnalyticsCount(summary.totalRuns, formatValue)}
      delta={summary.runsDeltaPercent}
      icon={<Activity className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.successRateLabel}
      valueText={`${summary.successRate.toFixed(1)}%`}
      delta={summary.successRateDeltaPercent}
      icon={<Gauge className="size-3.5 shrink-0 text-success" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.totalTokensLabel}
      valueText={formatAgentAnalyticsTokens(summary.totalTokens, formatValue)}
      delta={summary.tokensDeltaPercent}
      icon={<Cpu className="size-3.5 shrink-0 text-warning" aria-hidden="true" />}
    />
    <AgentAnalyticsMetricCard
      label={labels.estimatedCostLabel}
      valueText={formatAgentAnalyticsCost(summary.estimatedCostUsd)}
      delta={summary.costDeltaPercent}
      icon={<Coins className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
    />
  </section>
);

export const AgentAnalyticsHeader = (props: AgentAnalyticsHeaderProps) => (
  <header data-slot="agent-analytics-header" className={agentAnalyticsHeaderClass}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.projectName && (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
              {props.projectName}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <AgentAnalyticsPeriodPicker
        periods={props.periods}
        selectedPeriod={props.selectedPeriod}
        label={props.labels.periodFilterLabel}
        onPeriodChange={props.onPeriodChange}
      />
    </div>
    <AgentAnalyticsKpiGrid
      summary={props.summary}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
