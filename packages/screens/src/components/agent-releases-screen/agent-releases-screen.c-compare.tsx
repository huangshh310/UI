"use client";

import { CheckCircle2, RefreshCw, ShieldAlert, ShieldCheck, ShieldOff } from "lucide-react";
import {
  countPassedReleaseGates,
  formatReleaseMetricValue,
  formatReleaseNumber,
  getReleaseGateStatusLabel,
  resolveMetricBarPercents,
  resolveMetricDelta,
} from "./agent-releases-screen.a-model.js";
import type {
  AgentReleaseGate,
  AgentReleaseGateAction,
  AgentReleaseMetricComparison,
  AgentReleaseRecord,
  AgentReleasesLabels,
} from "./agent-releases-screen.types.js";
import {
  agentReleasesDeltaBadgeVariants,
  agentReleasesGateCardVariants,
  agentReleasesGateStatusVariants,
  agentReleasesSubtleButtonClass,
} from "./agent-releases-screen.variants.js";

const ReleaseMetricSideBox = ({
  caption,
  valueText,
  barPercent,
  highlighted,
}: {
  caption: string;
  valueText: string;
  barPercent: number;
  highlighted: boolean;
}) => (
  <div
    className={
      highlighted
        ? "rounded-lg border-0 bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "rounded-lg border-0 bg-secondary/35 px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]"
    }
  >
    <p
      className={
        highlighted
          ? "m-0 font-mono text-[10px] text-info tabular-nums"
          : "m-0 font-mono text-[10px] text-muted-foreground tabular-nums"
      }
    >
      {caption}
    </p>
    <p className="m-0 mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
      {valueText}
    </p>
    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={highlighted ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-input"}
        style={{ width: `${barPercent}%` }}
      />
    </div>
  </div>
);

const ReleaseMetricCard = ({
  metric,
  baselineVersion,
  candidateVersion,
  labels,
  formatValue,
}: {
  metric: AgentReleaseMetricComparison;
  baselineVersion: string;
  candidateVersion: string;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}) => {
  const delta = resolveMetricDelta(metric, formatValue);
  const bars = resolveMetricBarPercents(metric);

  return (
    <article
      data-slot="agent-releases-metric-card"
      data-metric-key={metric.key}
      className="flex flex-col gap-2.5 rounded-xl border-0 bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="m-0 truncate text-xs font-semibold text-foreground">{metric.label}</h3>
          {metric.thresholdLabel && (
            <p className="m-0 font-mono text-[10px] text-muted-foreground tabular-nums">
              {metric.thresholdLabel}
            </p>
          )}
        </div>
        <span className={agentReleasesDeltaBadgeVariants({ tone: delta.tone })}>{delta.text}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ReleaseMetricSideBox
          caption={`${labels.baselineLabel} (${baselineVersion})`}
          valueText={formatReleaseMetricValue(metric.baselineValue, metric.unit, formatValue)}
          barPercent={bars.baselinePct}
          highlighted={false}
        />
        <ReleaseMetricSideBox
          caption={`${labels.candidateLabel} (${candidateVersion})`}
          valueText={formatReleaseMetricValue(metric.candidateValue, metric.unit, formatValue)}
          barPercent={bars.candidatePct}
          highlighted
        />
      </div>
    </article>
  );
};

export interface ReleasesMetricsSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}

export const ReleasesMetricsSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
}: ReleasesMetricsSectionProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-releases-metrics"
    className="flex min-w-0 flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.metricsHeading}</h2>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.baselineVersionPrefix} {release.baselineVersion} vs {labels.candidateVersionPrefix}{" "}
        {release.version}
      </span>
    </div>
    <div className="grid grid-cols-1 gap-2.5 @[620px]:grid-cols-2">
      {release.metrics.map((metric) => (
        <ReleaseMetricCard
          key={metric.id}
          metric={metric}
          baselineVersion={release.baselineVersion}
          candidateVersion={release.version}
          labels={labels}
          formatValue={formatValue}
        />
      ))}
    </div>
  </section>
);

const ReleaseGateIcon = ({ status }: { status: AgentReleaseGate["status"] }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "blocked") {
    return <ShieldOff className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  if (status === "overridden") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <RefreshCw className="size-3.5 shrink-0 text-info" aria-hidden="true" />;
};

const ReleaseGateActions = ({
  release,
  gate,
  labels,
  onReviewGate,
}: {
  release: AgentReleaseRecord;
  gate: AgentReleaseGate;
  labels: AgentReleasesLabels;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}) => (
  <div className="flex items-center gap-1.5">
    <button
      type="button"
      data-slot="agent-releases-gate-recheck"
      onClick={() => onReviewGate(release, gate, "recheck")}
      className={agentReleasesSubtleButtonClass}
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      <span>{labels.recheckGateAction}</span>
    </button>
    {(gate.status === "blocked" || gate.status === "rechecking") && (
      <button
        type="button"
        data-slot="agent-releases-gate-override"
        onClick={() => onReviewGate(release, gate, "override")}
        className={agentReleasesSubtleButtonClass}
      >
        <ShieldCheck className="size-3" aria-hidden="true" />
        <span>{labels.overrideGateAction}</span>
      </button>
    )}
  </div>
);

const ReleaseGateCard = ({
  release,
  gate,
  labels,
  onReviewGate,
}: {
  release: AgentReleaseRecord;
  gate: AgentReleaseGate;
  labels: AgentReleasesLabels;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}) => (
  <article
    data-slot="agent-releases-gate-card"
    data-gate-id={gate.id}
    data-gate-status={gate.status}
    className={agentReleasesGateCardVariants({ status: gate.status })}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <ReleaseGateIcon status={gate.status} />
        <h3 className="m-0 truncate text-xs font-semibold text-foreground">{gate.name}</h3>
      </div>
      <span className={agentReleasesGateStatusVariants({ status: gate.status })}>
        {getReleaseGateStatusLabel(gate.status, labels)}
      </span>
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{gate.detail}</p>
    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {gate.category}
        </span>
        {gate.metricSummary && (
          <span className="font-mono text-[10.5px] tabular-nums">{gate.metricSummary}</span>
        )}
      </div>
      <ReleaseGateActions
        release={release}
        gate={gate}
        labels={labels}
        onReviewGate={onReviewGate}
      />
    </div>
  </article>
);

export interface ReleasesGatesSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}

export const ReleasesGatesSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
  onReviewGate,
}: ReleasesGatesSectionProps) => {
  const passedCount = countPassedReleaseGates(release.gates);
  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-releases-gates"
      className="flex min-w-0 flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.gatesHeading}</h2>
        <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          {labels.gateSummary(
            formatReleaseNumber(passedCount, formatValue),
            formatReleaseNumber(release.gates.length, formatValue),
          )}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {release.gates.map((gate) => (
          <ReleaseGateCard
            key={gate.id}
            release={release}
            gate={gate}
            labels={labels}
            onReviewGate={onReviewGate}
          />
        ))}
      </div>
    </section>
  );
};
