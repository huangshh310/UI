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
  agentUsagePrimaryBtnClass,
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

const AgentUsageKpiTile = ({
  label,
  valueText,
  subText,
}: {
  label: string;
  valueText: string;
  subText?: string;
}) => (
  <article
    data-slot="agent-usage-kpi"
    className="box-border flex min-w-0 flex-col gap-1.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <span className="truncate text-[11px] font-medium text-muted-foreground">{label}</span>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {valueText}
      </span>
      {subText && (
        <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
          {subText}
        </span>
      )}
    </div>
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
        <p className="m-0 text-xs leading-relaxed text-foreground">{forecast.sentence}</p>
      </div>
    </div>
  </div>
);

export interface AgentUsageOverviewStripProps {
  currencySymbol: string;
  budget: AgentUsageBudgetOverview;
  effectiveLimit: number;
  forecast: AgentUsageForecastSummary;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
}

export const AgentUsageOverviewStrip = ({
  currencySymbol,
  budget,
  effectiveLimit,
  forecast,
  labels,
  formatValue,
}: AgentUsageOverviewStripProps) => {
  const spentRatio = effectiveLimit > 0 ? (budget.currentSpend / effectiveLimit) * 100 : 0;
  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label={labels.kpiSectionLabel}
        className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[720px]:grid-cols-4"
      >
        <AgentUsageKpiTile
          label={labels.currentSpendLabel}
          valueText={formatAgentUsageCurrency(budget.currentSpend, currencySymbol, formatValue)}
          subText={`${spentRatio.toFixed(1)}%`}
        />
        <AgentUsageKpiTile
          label={labels.projectedSpendLabel}
          valueText={formatAgentUsageCurrency(budget.projectedSpend, currencySymbol, formatValue)}
          subText={`${forecast.usedPercent.toFixed(1)}%`}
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
      <AgentUsageForecastBanner
        forecast={forecast}
        currencySymbol={currencySymbol}
        labels={labels}
        formatValue={formatValue}
      />
    </div>
  );
};

export interface AgentUsageForecastHeaderProps {
  title?: string;
  subtitle?: string;
  billingCycleLabel?: string;
  labels: AgentUsageScreenLabels;
  onOpenBudgetDialog: () => void;
}

export const AgentUsageForecastHeader = (props: AgentUsageForecastHeaderProps) => (
  <header data-slot="agent-usage-header" className={agentUsageHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5">
      <h2 className="m-0 truncate text-sm font-semibold text-foreground">
        {props.title ?? props.labels.defaultTitle}
      </h2>
      {props.billingCycleLabel && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          <CalendarClock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{props.billingCycleLabel}</span>
        </span>
      )}
      <p className="m-0 truncate text-xs text-muted-foreground">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <button type="button" onClick={props.onOpenBudgetDialog} className={agentUsagePrimaryBtnClass}>
      <SlidersHorizontal className="size-3.5" aria-hidden="true" />
      <span>{props.labels.adjustBudgetAction}</span>
    </button>
  </header>
);
