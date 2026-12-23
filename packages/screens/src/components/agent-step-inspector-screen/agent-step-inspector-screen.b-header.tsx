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
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Layers className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{props.stepName}</h2>
    </div>
    {props.stepId && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.stepId}
      </span>
    )}
    {props.runId && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.runId}
      </span>
    )}
    <span
      data-slot="agent-step-status-badge"
      className={agentStepStatusBadgeVariants({ status: props.status })}
    >
      {getStepStatusLabel(props.status, props.labels)}
    </span>
    {props.description && (
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
        {props.description}
      </p>
    )}
  </div>
);

const StepMetricsStrip = (
  props: Pick<
    StepHeaderBarProps,
    "model" | "durationMs" | "successRate" | "passedCount" | "totalCount" | "labels" | "formatValue"
  >,
) => (
  <dl data-slot="agent-step-meta-strip" className="m-0 flex flex-wrap items-center gap-1.5">
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Cpu className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.modelMetricLabel}</dt>
      <dd className="m-0 font-mono text-[11.5px] font-medium text-foreground">{props.model}</dd>
    </div>
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.durationMetricLabel}</dt>
      <dd className="m-0 font-mono text-[11.5px] font-medium text-foreground tabular-nums">
        {props.labels.durationLabel(formatStepNumber(props.durationMs, props.formatValue))}
      </dd>
    </div>
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <CheckCircle2 className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.successRateMetricLabel}</dt>
      <dd
        data-slot="agent-step-success-rate"
        className={`m-0 ${agentStepSuccessRateVariants({ tone: resolveSuccessRateTone(props.successRate) })}`}
      >
        {formatStepNumber(props.successRate, props.formatValue)}%
      </dd>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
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
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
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
