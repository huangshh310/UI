"use client";

/**
 * AgentExecutionsScreen 详情抽屉内部子区块：指标卡片、子阶段清单、审批与 I/O 快照。
 */
import { AlertTriangle, CheckCircle2, Layers, Terminal } from "lucide-react";
import {
  formatExecutionCost,
  formatExecutionDuration,
  formatExecutionNumber,
  getExecutionStageKindLabel,
} from "./agent-executions-screen.a-model.js";
import type {
  AgentExecutionRun,
  AgentExecutionsScreenLabels,
  AgentExecutionStage,
} from "./agent-executions-screen.types.js";

export const DrawerMetricsGrid = ({
  run,
  labels,
  formatValue,
}: {
  run: AgentExecutionRun;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-2">
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.startedAtHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {run.startedAtLabel}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.durationHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatExecutionDuration(run.durationMs, formatValue)}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.tokensHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {run.tokensUsed !== undefined ? formatExecutionNumber(run.tokensUsed, formatValue) : "—"}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.costHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatExecutionCost(run.costUsd)}
      </dd>
    </div>
  </dl>
);

export const DrawerStagesSection = ({
  stages,
  labels,
  formatValue,
}: {
  stages: readonly AgentExecutionStage[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (stages.length === 0) return null;
  return (
    <section className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
      <h3 className="m-0 flex items-center gap-1.5 border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
        <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {labels.stagesHeading}
      </h3>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {stages.map((stage) => (
          <li key={stage.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {getExecutionStageKindLabel(stage.kind, labels)}
              </span>
              <span className="truncate text-foreground">{stage.label}</span>
            </span>
            <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
              +{formatExecutionDuration(stage.offsetMs, formatValue)} ·{" "}
              {formatExecutionDuration(stage.durationMs, formatValue)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

const DrawerApprovalBlock = ({
  run,
  isApproved,
  labels,
}: {
  run: AgentExecutionRun;
  isApproved: boolean;
  labels: AgentExecutionsScreenLabels;
}) => {
  if (!run.pendingApproval) return null;
  return (
    <section className="rounded-xl bg-warning/10 p-3 shadow-[0_0_0_0.5px_var(--ui-warning)]">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-warning">
        <span>{labels.approvalHeading}</span>
        {isApproved && (
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] text-success">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {labels.approvedTag}
          </span>
        )}
      </div>
      <p className="mt-1 mb-0 text-xs font-semibold text-foreground">{run.pendingApproval.title}</p>
      <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">
        {run.pendingApproval.summary}
      </p>
      {run.pendingApproval.commandPreview && (
        <pre className="mt-2 mb-0 overflow-x-auto rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {run.pendingApproval.commandPreview}
        </pre>
      )}
    </section>
  );
};

const DrawerSnapshotBlock = ({
  heading,
  content,
  withIcon,
}: {
  heading: string;
  content?: string;
  withIcon?: boolean;
}) => {
  if (!content) return null;
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        {withIcon && <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        {heading}
      </h3>
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {content}
      </pre>
    </section>
  );
};

export const DrawerContextBlocks = ({
  run,
  isApproved,
  labels,
}: {
  run: AgentExecutionRun;
  isApproved: boolean;
  labels: AgentExecutionsScreenLabels;
}) => (
  <>
    <DrawerApprovalBlock run={run} isApproved={isApproved} labels={labels} />
    {run.errorMessage && (
      <section className="rounded-xl bg-destructive/10 p-3 shadow-[0_0_0_0.5px_var(--ui-destructive)]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          <span>{labels.errorHeading}</span>
        </div>
        <p className="mt-1 mb-0 font-mono text-[11px] leading-relaxed text-foreground">
          {run.errorMessage}
        </p>
      </section>
    )}
    {run.contextSummary && (
      <section className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <h3 className="m-0 mb-1 text-[11.5px] font-semibold text-foreground">
          {labels.contextHeading}
        </h3>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{run.contextSummary}</p>
      </section>
    )}
    <DrawerSnapshotBlock heading={labels.inputHeading} content={run.inputSnapshot} withIcon />
    <DrawerSnapshotBlock heading={labels.outputHeading} content={run.outputSnapshot} />
  </>
);
