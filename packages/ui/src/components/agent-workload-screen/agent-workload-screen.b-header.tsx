"use client";

import { Clock, Flame, Gauge } from "lucide-react";
import type { ReactNode } from "react";
import { formatWorkloadDuration, formatWorkloadNumber } from "./agent-workload-screen.a-model.js";
import type {
  AgentWorkloadScreenLabels,
  AgentWorkloadSummary,
} from "./agent-workload-screen.types.js";
import { agentWorkloadHeaderClass } from "./agent-workload-screen.variants.js";

const AgentWorkloadSummaryCard = ({
  label,
  valueText,
  subText,
  icon,
}: {
  label: string;
  valueText: string;
  subText?: string;
  icon: ReactNode;
}) => (
  <article
    data-slot="agent-workload-kpi"
    className="box-border flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-background p-3.5"
  >
    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      {icon}
      <span className="truncate">{label}</span>
    </div>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-xl font-semibold text-foreground tabular-nums">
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

export interface AgentWorkloadHeaderProps {
  title?: string;
  subtitle?: string;
  currentHour: string;
  summary: AgentWorkloadSummary;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentWorkloadSummaryGrid = ({
  summary,
  labels,
  formatValue,
}: {
  summary: AgentWorkloadSummary;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const peakText =
    summary.busiestUtilizationPercent !== undefined
      ? labels.peakRatioSuffix(String(Math.round(summary.busiestUtilizationPercent)))
      : undefined;
  const capacityText =
    summary.activeWorkers !== undefined && summary.totalCapacity !== undefined
      ? labels.workersRatioSummary(
          formatWorkloadNumber(summary.activeWorkers, formatValue),
          formatWorkloadNumber(summary.totalCapacity, formatValue),
        )
      : undefined;

  return (
    <section className="grid grid-cols-1 gap-3 @[620px]:grid-cols-3">
      <AgentWorkloadSummaryCard
        label={labels.busiestHourLabel}
        valueText={summary.busiestHour || "-"}
        subText={peakText}
        icon={<Flame className="size-3.5 shrink-0 text-warning" aria-hidden="true" />}
      />
      <AgentWorkloadSummaryCard
        label={labels.maxWaitLabel}
        valueText={formatWorkloadDuration(summary.maxWaitSeconds)}
        icon={<Clock className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />}
      />
      <AgentWorkloadSummaryCard
        label={labels.liveLoadLabel}
        valueText={`${Math.round(summary.liveUtilizationPercent)}%`}
        subText={capacityText}
        icon={<Gauge className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
      />
    </section>
  );
};

export const AgentWorkloadHeader = (props: AgentWorkloadHeaderProps) => (
  <header data-slot="agent-workload-header" className={agentWorkloadHeaderClass}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="m-0 text-lg font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      {props.currentHour && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 font-mono text-[11px] font-medium text-primary-foreground tabular-nums">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary-foreground motion-reduce:animate-none"
          />
          <span>
            {props.currentHour} · {props.labels.currentHourTag}
          </span>
        </span>
      )}
    </div>
    <AgentWorkloadSummaryGrid
      summary={props.summary}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
