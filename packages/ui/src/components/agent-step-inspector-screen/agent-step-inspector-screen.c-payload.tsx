"use client";

/**
 * AgentStepInspectorScreen 输入数据（Input）与最终输出（Output）结构化载荷栏。
 */
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { formatStepNumber } from "./agent-step-inspector-screen.a-model.js";
import type {
  AgentStepInspectorLabels,
  AgentStepPayload,
} from "./agent-step-inspector-screen.types.js";
import { agentStepScrollAreaClass } from "./agent-step-inspector-screen.variants.js";

export interface StepPayloadPaneProps {
  kind: "input" | "output";
  regionLabel: string;
  heading: string;
  payload: AgentStepPayload;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
}

const StepPayloadHeader = ({
  kind,
  heading,
  payload,
}: Pick<StepPayloadPaneProps, "kind" | "heading" | "payload">) => (
  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
    <div className="flex min-w-0 items-center gap-1.5">
      {kind === "input" ? (
        <ArrowDownToLine className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      ) : (
        <ArrowUpFromLine className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      )}
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{heading}</h2>
    </div>
    <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
      {payload.format}
    </span>
  </div>
);

const StepPayloadSummaryCard = ({
  payload,
  labels,
  formatValue,
}: Pick<StepPayloadPaneProps, "payload" | "labels" | "formatValue">) => (
  <div className="rounded-xl border border-border bg-background p-3">
    <p className="m-0 text-xs font-semibold text-foreground">{payload.title}</p>
    <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
      <span>{labels.recordCountLabel(formatStepNumber(payload.recordCount, formatValue))}</span>
      {payload.tokens !== undefined && (
        <span>· {labels.tokensLabel(formatStepNumber(payload.tokens, formatValue))}</span>
      )}
    </div>
    {payload.summaryFields.length > 0 && (
      <dl className="mt-2.5 mb-0 flex flex-col gap-1.5 border-t border-border pt-2.5">
        {payload.summaryFields.map((field) => (
          <div key={field.key} className="flex items-center justify-between gap-2 text-xs">
            <dt className="truncate text-muted-foreground">{field.key}</dt>
            <dd className="m-0 shrink-0 font-mono font-medium text-foreground">{field.value}</dd>
          </div>
        ))}
      </dl>
    )}
  </div>
);

export const StepPayloadPane = (props: StepPayloadPaneProps) => {
  const borderClass =
    props.kind === "input"
      ? "border-b border-border @[720px]:border-r @[720px]:border-b-0"
      : "border-t border-border @[720px]:border-t-0 @[720px]:border-l";

  return (
    <section
      aria-label={props.regionLabel}
      data-slot={`agent-step-${props.kind}-pane`}
      className={`flex min-h-0 flex-col bg-card ${borderClass}`}
    >
      <StepPayloadHeader kind={props.kind} heading={props.heading} payload={props.payload} />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${agentStepScrollAreaClass} flex flex-col gap-3 p-3.5`}
      >
        <StepPayloadSummaryCard
          payload={props.payload}
          labels={props.labels}
          formatValue={props.formatValue}
        />
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="m-0 text-[11px] font-semibold text-muted-foreground">
            {props.labels.rawPreviewHeading}
          </p>
          <pre className="mt-2 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
            {props.payload.rawPreview}
          </pre>
        </div>
      </div>
    </section>
  );
};
