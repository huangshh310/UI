"use client";

/**
 * AgentRunDetailScreen 顶部指标汇总带、类型占比条与步骤类型筛选栏。
 */
import { Clock, Coins, Cpu, Layers } from "lucide-react";
import type { ReactNode } from "react";
import {
  computeSpanKindDistribution,
  formatRunDetailCost,
  formatRunDetailDuration,
  formatRunDetailNumber,
  getRunDetailKindCssVar,
  getRunDetailSpanKindLabel,
  getRunDetailStatusLabel,
  RUN_DETAIL_SPAN_KINDS,
} from "./agent-run-detail-screen.a-model.js";
import type {
  AgentRunDetailLabels,
  AgentRunDetailSummary,
  AgentRunSpan,
  AgentRunSpanFilter,
} from "./agent-run-detail-screen.types.js";
import {
  agentRunDetailStatusBadgeVariants,
  agentRunSpanFilterChipVariants,
} from "./agent-run-detail-screen.variants.js";

export interface RunDetailSummaryBandProps {
  regionLabel: string;
  runId: string;
  title: string;
  subtitle?: string;
  agentName?: string;
  modelName?: string;
  startedAtLabel?: string;
  summary: AgentRunDetailSummary;
  spans: readonly AgentRunSpan[];
  kindFilter: AgentRunSpanFilter;
  kindCounts: Readonly<Record<AgentRunSpanFilter, number>>;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (filter: AgentRunSpanFilter) => void;
}

const RunDetailMetricCard = ({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
}) => (
  <div className="box-border flex flex-col gap-1 rounded-xl border border-border bg-background px-3 py-2">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      {icon}
      <span>{label}</span>
    </div>
    <div className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</div>
    {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
  </div>
);

const RunDetailMetricsGrid = ({
  summary,
  labels,
  formatValue,
}: {
  summary: AgentRunDetailSummary;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => {
  const tokensHint =
    summary.inputTokens !== undefined && summary.outputTokens !== undefined
      ? labels.tokensBreakdown(
          formatRunDetailNumber(summary.inputTokens, formatValue),
          formatRunDetailNumber(summary.outputTokens, formatValue),
        )
      : undefined;

  return (
    <div className="grid grid-cols-2 gap-2.5 @[720px]:grid-cols-4">
      <RunDetailMetricCard
        icon={<Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalDurationLabel}
        value={formatRunDetailDuration(summary.totalDurationMs, formatValue)}
      />
      <RunDetailMetricCard
        icon={<Coins className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalCostLabel}
        value={formatRunDetailCost(summary.totalCostUsd)}
      />
      <RunDetailMetricCard
        icon={<Cpu className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalTokensLabel}
        value={formatRunDetailNumber(summary.totalTokens, formatValue)}
        hint={tokensHint}
      />
      <RunDetailMetricCard
        icon={<Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.runStatusLabel}
        value={
          <span className={agentRunDetailStatusBadgeVariants({ status: summary.status })}>
            {getRunDetailStatusLabel(summary.status, labels)}
          </span>
        }
      />
    </div>
  );
};

const RunDetailDistributionSvg = ({
  spans,
  ariaLabel,
}: {
  spans: readonly AgentRunSpan[];
  ariaLabel: string;
}) => {
  const segments = computeSpanKindDistribution(spans);
  return (
    <figure aria-label={ariaLabel} className="m-0">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 6"
        preserveAspectRatio="none"
        className="block h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        {segments.map((seg) =>
          seg.width > 0 ? (
            <rect
              key={seg.kind}
              x={seg.x}
              y={0}
              width={seg.width}
              height={6}
              fill={getRunDetailKindCssVar(seg.kind)}
            />
          ) : null,
        )}
      </svg>
    </figure>
  );
};

const RunDetailKindFilterBar = ({
  kindFilter,
  kindCounts,
  labels,
  formatValue,
  onKindFilterChange,
}: {
  kindFilter: AgentRunSpanFilter;
  kindCounts: Readonly<Record<AgentRunSpanFilter, number>>;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (filter: AgentRunSpanFilter) => void;
}) => {
  const options: readonly AgentRunSpanFilter[] = ["all", ...RUN_DETAIL_SPAN_KINDS];
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{labels.filterLegend}</legend>
      {options.map((option) => {
        const label =
          option === "all" ? labels.filterAll : getRunDetailSpanKindLabel(option, labels);
        const active = kindFilter === option;
        return (
          <button
            key={option}
            type="button"
            data-slot="agent-run-detail-filter"
            data-filter={option}
            aria-pressed={active}
            onClick={() => onKindFilterChange(option)}
            className={agentRunSpanFilterChipVariants({ active })}
          >
            {option !== "all" && (
              <svg viewBox="0 0 8 8" className="size-2 shrink-0" aria-hidden="true">
                <circle cx={4} cy={4} r={4} fill={getRunDetailKindCssVar(option)} />
              </svg>
            )}
            <span>{label}</span>
            <span className="font-mono text-[10px] tabular-nums">
              {formatRunDetailNumber(kindCounts[option], formatValue)}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
};

const RunDetailTitleRow = (
  props: Pick<
    RunDetailSummaryBandProps,
    "runId" | "title" | "subtitle" | "agentName" | "modelName" | "startedAtLabel" | "labels"
  >,
) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {props.runId}
          </span>
        )}
      </div>
      {props.subtitle && (
        <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{props.subtitle}</p>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {props.agentName && (
        <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-foreground">
          {props.agentName}
        </span>
      )}
      {props.modelName && (
        <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-foreground">
          {props.modelName}
        </span>
      )}
      {props.startedAtLabel && (
        <span className="font-mono text-[11px]">{props.startedAtLabel}</span>
      )}
    </div>
  </div>
);

export const RunDetailSummaryBand = (props: RunDetailSummaryBandProps) => (
  <header
    aria-label={props.regionLabel}
    data-slot="agent-run-detail-summary"
    className="flex shrink-0 flex-col gap-3 border-b border-border bg-card px-4 py-3.5"
  >
    <RunDetailTitleRow
      runId={props.runId}
      title={props.title}
      subtitle={props.subtitle}
      agentName={props.agentName}
      modelName={props.modelName}
      startedAtLabel={props.startedAtLabel}
      labels={props.labels}
    />
    <RunDetailMetricsGrid
      summary={props.summary}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <RunDetailDistributionSvg spans={props.spans} ariaLabel={props.labels.distributionChartLabel} />
    <RunDetailKindFilterBar
      kindFilter={props.kindFilter}
      kindCounts={props.kindCounts}
      labels={props.labels}
      formatValue={props.formatValue}
      onKindFilterChange={props.onKindFilterChange}
    />
  </header>
);
