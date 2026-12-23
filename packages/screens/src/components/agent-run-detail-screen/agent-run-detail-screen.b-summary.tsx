"use client";

/**
 * AgentRunDetailScreen 顶部指标汇总带、类型占比条与步骤类型筛选栏。
 */
import { Activity, Clock, Coins, Cpu, Layers, Pause, Play, RefreshCw } from "lucide-react";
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
  runDetailPrimaryButtonClass,
  runDetailSecondaryButtonClass,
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
  paused?: boolean;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (filter: AgentRunSpanFilter) => void;
  onTogglePause?: () => void;
  onHeaderRetry?: () => void;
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
  <div className="box-border flex flex-col gap-1 rounded-xl bg-card px-3 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      {icon}
      <span>{label}</span>
    </div>
    <div className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</div>
    {hint && (
      <div className="font-mono text-[10.5px] text-muted-foreground tabular-nums">{hint}</div>
    )}
  </div>
);

const RunDetailMetricsGrid = ({ summary, labels, formatValue }: RunDetailSummaryBandProps) => {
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
        className="block h-1.5 w-full overflow-hidden rounded-full bg-secondary"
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
}: RunDetailSummaryBandProps) => {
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

const RunDetailTopBarActions = ({
  summary,
  paused,
  labels,
  onTogglePause,
  onHeaderRetry,
}: RunDetailSummaryBandProps) => {
  if (summary.status === "running" && onTogglePause) {
    const Icon = paused ? Play : Pause;
    return (
      <button
        type="button"
        aria-pressed={Boolean(paused)}
        onClick={onTogglePause}
        className={runDetailSecondaryButtonClass}
      >
        <Icon className="size-3" aria-hidden="true" />
        <span>{paused ? "继续" : "暂停"}</span>
      </button>
    );
  }
  if ((summary.status === "failed" || summary.status === "partial_failed") && onHeaderRetry) {
    return (
      <button type="button" onClick={onHeaderRetry} className={runDetailPrimaryButtonClass}>
        <RefreshCw className="size-3" aria-hidden="true" />
        <span>{labels.retry}</span>
      </button>
    );
  }
  return null;
};

const RunDetailTitleMeta = (props: RunDetailSummaryBandProps) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
    {props.agentName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-medium text-foreground">
        {props.agentName}
      </span>
    )}
    {props.modelName && (
      <span className="rounded-[5px] bg-card px-1.5 py-0.5 font-mono text-[10.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.modelName}
      </span>
    )}
    {props.startedAtLabel && (
      <span className="font-mono text-[11px] tabular-nums">{props.startedAtLabel}</span>
    )}
    <RunDetailTopBarActions {...props} />
  </div>
);

const RunDetailTitleRow = (props: RunDetailSummaryBandProps) => (
  <div className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Activity className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
      </div>
      {props.runId && (
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {props.runId}
        </span>
      )}
      <span className={agentRunDetailStatusBadgeVariants({ status: props.summary.status })}>
        {getRunDetailStatusLabel(props.summary.status, props.labels)}
      </span>
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[900px]:inline">
          {props.subtitle}
        </p>
      )}
    </div>
    <RunDetailTitleMeta {...props} />
  </div>
);

export const RunDetailSummaryBand = (props: RunDetailSummaryBandProps) => (
  <header
    aria-label={props.regionLabel}
    data-slot="agent-run-detail-summary"
    className="flex shrink-0 flex-col bg-card"
  >
    <RunDetailTitleRow {...props} />
    <div className="flex flex-col gap-2.5 border-b border-border/60 bg-card px-4 py-3">
      <RunDetailMetricsGrid {...props} />
      <RunDetailDistributionSvg
        spans={props.spans}
        ariaLabel={props.labels.distributionChartLabel}
      />
    </div>
    <div className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <RunDetailKindFilterBar {...props} />
    </div>
  </header>
);
