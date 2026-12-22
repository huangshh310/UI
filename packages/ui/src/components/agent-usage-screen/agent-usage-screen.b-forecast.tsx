"use client";

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  formatAgentUsageCount,
  formatAgentUsageCurrency,
  type AgentUsageForecastSummary,
} from "./agent-usage-screen.a-model.js";
import type {
  AgentUsageBudgetOverview,
  AgentUsageForecastHealth,
  AgentUsageScreenLabels,
} from "./agent-usage-screen.types.js";
import {
  agentUsageForecastBadgeVariants,
  agentUsageForecastBannerVariants,
  agentUsageHeaderClass,
  agentUsageSecondaryBtnClass,
} from "./agent-usage-screen.variants.js";

const ForecastStatusIcon = ({ health }: { health: AgentUsageForecastHealth }) => {
  if (health === "healthy") {
    return <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />;
  }
  if (health === "tight") {
    return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />;
};

const AgentUsageKpiTile = ({ label, valueText }: { label: string; valueText: string }) => (
  <article
    data-slot="agent-usage-kpi"
    className="box-border flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-background p-3.5"
  >
    <span className="truncate text-xs font-medium text-muted-foreground">{label}</span>
    <span className="font-mono text-xl font-semibold text-foreground tabular-nums">
      {valueText}
    </span>
  </article>
);

const AgentUsageForecastBanner = ({
  forecast,
  currencySymbol,
  labels,
  formatValue,
}: {
  forecast: AgentUsageForecastSummary;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div
    data-slot="agent-usage-forecast-banner"
    data-health={forecast.health}
    className={agentUsageForecastBannerVariants({ health: forecast.health })}
  >
    <div className="flex min-w-0 items-start gap-2.5">
      <ForecastStatusIcon health={forecast.health} />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={agentUsageForecastBadgeVariants({ health: forecast.health })}>
            {forecast.badgeText}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
            <TrendingUp className="size-3 shrink-0" aria-hidden="true" />
            {labels.dailyRateCaption(
              formatAgentUsageCurrency(forecast.dailyRate, currencySymbol, formatValue),
            )}
          </span>
        </div>
        <p className="m-0 text-xs font-medium leading-relaxed text-foreground">
          {forecast.sentence}
        </p>
      </div>
    </div>
  </div>
);

const AgentUsageKpiGrid = ({
  budget,
  effectiveLimit,
  currencySymbol,
  labels,
  formatValue,
}: {
  budget: AgentUsageBudgetOverview;
  effectiveLimit: number;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <section className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[720px]:grid-cols-4">
    <AgentUsageKpiTile
      label={labels.currentSpendLabel}
      valueText={formatAgentUsageCurrency(budget.currentSpend, currencySymbol, formatValue)}
    />
    <AgentUsageKpiTile
      label={labels.projectedSpendLabel}
      valueText={formatAgentUsageCurrency(budget.projectedSpend, currencySymbol, formatValue)}
    />
    <AgentUsageKpiTile
      label={labels.monthlyBudgetLabel}
      valueText={formatAgentUsageCurrency(effectiveLimit, currencySymbol, formatValue)}
    />
    <AgentUsageKpiTile
      label={labels.cycleProgressLabel}
      valueText={labels.cycleDaysValue(
        formatAgentUsageCount(budget.elapsedDays, formatValue),
        formatAgentUsageCount(budget.totalDays, formatValue),
      )}
    />
  </section>
);

export interface AgentUsageForecastHeaderProps {
  title?: string;
  subtitle?: string;
  billingCycleLabel?: string;
  currencySymbol: string;
  budget: AgentUsageBudgetOverview;
  effectiveLimit: number;
  forecast: AgentUsageForecastSummary;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onOpenBudgetDialog: () => void;
}

export const AgentUsageForecastHeader = (props: AgentUsageForecastHeaderProps) => (
  <header data-slot="agent-usage-header" className={agentUsageHeaderClass}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.billingCycleLabel && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
              <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
              <span>{props.billingCycleLabel}</span>
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <button
        type="button"
        onClick={props.onOpenBudgetDialog}
        className={agentUsageSecondaryBtnClass}
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        <span>{props.labels.adjustBudgetAction}</span>
      </button>
    </div>
    <AgentUsageForecastBanner
      forecast={props.forecast}
      currencySymbol={props.currencySymbol}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <AgentUsageKpiGrid
      budget={props.budget}
      effectiveLimit={props.effectiveLimit}
      currencySymbol={props.currencySymbol}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
