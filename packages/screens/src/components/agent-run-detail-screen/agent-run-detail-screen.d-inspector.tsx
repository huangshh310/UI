"use client";

/**
 * AgentRunDetailScreen 步骤载荷检查器：展示完整输入输出载荷、错误诊断与重试操作。
 */
import { AlertTriangle, RefreshCw } from "lucide-react";
import {
  formatRunDetailCost,
  formatRunDetailDuration,
  formatRunDetailNumber,
  getRunDetailSpanKindLabel,
} from "./agent-run-detail-screen.a-model.js";
import type { AgentRunDetailLabels, AgentRunSpan } from "./agent-run-detail-screen.types.js";
import {
  agentRunSpanKindBadgeVariants,
  runDetailPrimaryButtonClass,
  runDetailScrollAreaClass,
  runDetailSecondaryButtonClass,
} from "./agent-run-detail-screen.variants.js";

export interface RunDetailInspectorProps {
  regionLabel: string;
  span: AgentRunSpan | null;
  retried: boolean;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onRetrySpan: (span: AgentRunSpan) => void;
}

const RunDetailPayloadBlock = ({ heading, content }: { heading: string; content: string }) => (
  <div className="flex flex-col gap-1.5">
    <h3 className="m-0 text-[11.5px] font-semibold text-foreground">{heading}</h3>
    <pre
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="m-0 max-h-44 overflow-auto rounded-lg bg-secondary/45 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {content}
    </pre>
  </div>
);

const RunDetailInspectorMeta = ({
  span,
  labels,
  formatValue,
}: {
  span: AgentRunSpan;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid grid-cols-2 gap-2">
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="text-[10.5px] text-muted-foreground">{labels.inspectorStartOffsetLabel}</div>
      <div className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        +{formatRunDetailDuration(span.startMs, formatValue)}
      </div>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="text-[10.5px] text-muted-foreground">{labels.inspectorDurationLabel}</div>
      <div className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatRunDetailDuration(span.durationMs, formatValue)}
      </div>
    </div>
    {span.tokens !== undefined && (
      <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <div className="text-[10.5px] text-muted-foreground">{labels.inspectorTokensLabel}</div>
        <div className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatRunDetailNumber(span.tokens, formatValue)}
        </div>
      </div>
    )}
    {span.costUsd !== undefined && (
      <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <div className="text-[10.5px] text-muted-foreground">{labels.inspectorCostLabel}</div>
        <div className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatRunDetailCost(span.costUsd)}
        </div>
      </div>
    )}
  </div>
);

const RunDetailInspectorHeader = ({
  span,
  retried,
  labels,
  onRetrySpan,
}: {
  span: AgentRunSpan;
  retried: boolean;
  labels: AgentRunDetailLabels;
  onRetrySpan: (span: AgentRunSpan) => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.inspectorHeading}
        </span>
        <span className={agentRunSpanKindBadgeVariants({ kind: span.kind })}>
          {getRunDetailSpanKindLabel(span.kind, labels)}
        </span>
      </div>
      <h2 className="m-0 mt-1 text-xs font-semibold text-foreground">{span.name}</h2>
      {span.actorName && (
        <p className="mt-0.5 mb-0 text-[11px] text-muted-foreground">{span.actorName}</p>
      )}
    </div>
    <button
      type="button"
      data-slot="agent-run-detail-retry-btn"
      onClick={() => onRetrySpan(span)}
      className={
        span.kind === "failure" ? runDetailPrimaryButtonClass : runDetailSecondaryButtonClass
      }
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      {retried ? labels.retriedSpanTag : labels.retrySpanAction}
    </button>
  </div>
);

const RunDetailInspectorBody = ({
  span,
  labels,
  formatValue,
}: {
  span: AgentRunSpan;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={runDetailScrollAreaClass}
  >
    <div className="flex flex-col gap-3.5 p-4">
      <RunDetailInspectorMeta span={span} labels={labels} formatValue={formatValue} />
      {span.errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)]"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold">{labels.inspectorErrorHeading}</div>
            <p className="mt-0.5 mb-0 leading-relaxed">{span.errorMessage}</p>
          </div>
        </div>
      )}
      <RunDetailPayloadBlock heading={labels.inspectorInputHeading} content={span.inputPayload} />
      <RunDetailPayloadBlock heading={labels.inspectorOutputHeading} content={span.outputPayload} />
    </div>
  </div>
);

export const RunDetailInspectorPane = (props: RunDetailInspectorProps) => {
  const { span, labels } = props;
  if (!span) {
    return (
      <aside
        aria-label={props.regionLabel}
        data-slot="agent-run-detail-inspector"
        className="flex min-h-[200px] items-center justify-center border-t border-border/60 bg-card p-6 text-xs text-muted-foreground @[920px]:border-t-0 @[920px]:border-l"
      >
        {labels.inspectorEmptyHint}
      </aside>
    );
  }

  return (
    <aside
      aria-label={props.regionLabel}
      data-slot="agent-run-detail-inspector"
      data-span-id={span.id}
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[920px]:border-t-0 @[920px]:border-l"
    >
      <RunDetailInspectorHeader
        span={span}
        retried={props.retried}
        labels={labels}
        onRetrySpan={props.onRetrySpan}
      />
      <RunDetailInspectorBody span={span} labels={labels} formatValue={props.formatValue} />
    </aside>
  );
};
