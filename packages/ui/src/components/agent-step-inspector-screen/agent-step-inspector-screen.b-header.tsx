"use client";

/**
 * AgentStepInspectorScreen 顶部步骤元信息条：步骤名、模型、耗时与成功率。
 */
import { CheckCircle2, Clock, Cpu, Layers } from "lucide-react";
import {
  formatStepNumber,
  getStepStatusLabel,
  resolveSuccessRateTone,
} from "./agent-step-inspector-screen.a-model.js";
import type {
  AgentStepInspectorLabels,
  AgentStepStatus,
} from "./agent-step-inspector-screen.types.js";
import {
  agentStepStatusBadgeVariants,
  agentStepSuccessRateVariants,
} from "./agent-step-inspector-screen.variants.js";

export interface StepHeaderBarProps {
  runId?: string;
  stepId?: string;
  stepName: string;
  description?: string;
  model: string;
  status: AgentStepStatus;
  durationMs: number;
  successRate: number;
  passedCount: number;
  totalCount: number;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
}

const StepTitleSection = (
  props: Pick<
    StepHeaderBarProps,
    "runId" | "stepId" | "stepName" | "description" | "status" | "labels"
  >,
) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Layers className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.stepName}</h2>
        {props.stepId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {props.stepId}
          </span>
        )}
        {props.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {props.runId}
          </span>
        )}
        <span
          data-slot="agent-step-status-badge"
          className={agentStepStatusBadgeVariants({ status: props.status })}
        >
          {getStepStatusLabel(props.status, props.labels)}
        </span>
      </div>
      {props.description && (
        <p className="m-0 truncate text-xs text-muted-foreground">{props.description}</p>
      )}
    </div>
  </div>
);

const StepMetricsStrip = (
  props: Pick<
    StepHeaderBarProps,
    "model" | "durationMs" | "successRate" | "passedCount" | "totalCount" | "labels" | "formatValue"
  >,
) => (
  <dl data-slot="agent-step-meta-strip" className="m-0 flex flex-wrap items-center gap-2">
    <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
      <Cpu className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.modelMetricLabel}</dt>
      <dd className="m-0 font-mono text-xs font-medium text-foreground">{props.model}</dd>
    </div>
    <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
      <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.durationMetricLabel}</dt>
      <dd className="m-0 font-mono text-xs font-medium text-foreground">
        {props.labels.durationLabel(formatStepNumber(props.durationMs, props.formatValue))}
      </dd>
    </div>
    <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
      <CheckCircle2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.successRateMetricLabel}</dt>
      <dd
        data-slot="agent-step-success-rate"
        className={`m-0 ${agentStepSuccessRateVariants({ tone: resolveSuccessRateTone(props.successRate) })}`}
      >
        {formatStepNumber(props.successRate, props.formatValue)}%
      </dd>
      <span className="text-[11px] text-muted-foreground">
        (
        {props.labels.recordsSummary(
          formatStepNumber(props.passedCount, props.formatValue),
          formatStepNumber(props.totalCount, props.formatValue),
        )}
        )
      </span>
    </div>
  </dl>
);

export const StepHeaderBar = (props: StepHeaderBarProps) => (
  <header
    data-slot="agent-step-header"
    className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3"
  >
    <StepTitleSection
      runId={props.runId}
      stepId={props.stepId}
      stepName={props.stepName}
      description={props.description}
      status={props.status}
      labels={props.labels}
    />
    <StepMetricsStrip
      model={props.model}
      durationMs={props.durationMs}
      successRate={props.successRate}
      passedCount={props.passedCount}
      totalCount={props.totalCount}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
