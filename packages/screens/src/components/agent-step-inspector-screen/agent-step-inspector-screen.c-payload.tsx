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
import { agentStepCodeBlockClass } from "./agent-step-inspector-screen.variants.js";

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
  labels,
  formatValue,
}: Pick<StepPayloadPaneProps, "kind" | "heading" | "payload" | "labels" | "formatValue">) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
    <div className="flex min-w-0 items-center gap-1.5">
      {kind === "input" ? (
        <ArrowDownToLine className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      ) : (
        <ArrowUpFromLine className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      )}
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{heading}</h2>
      <span className="truncate text-[11px] text-muted-foreground">· {payload.title}</span>
    </div>
    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-foreground">
        {payload.format}
      </span>
      <span>{labels.recordCountLabel(formatStepNumber(payload.recordCount, formatValue))}</span>
      {payload.tokens !== undefined && (
        <span>· {labels.tokensLabel(formatStepNumber(payload.tokens, formatValue))}</span>
      )}
    </div>
  </div>
);

const StepPayloadSummaryFields = ({ payload }: Pick<StepPayloadPaneProps, "payload">) => {
  if (payload.summaryFields.length === 0) return null;
  return (
    <dl className="m-0 flex flex-col divide-y divide-border/50 border-t border-border/50">
      {payload.summaryFields.map((field) => (
        <div key={field.key} className="flex items-center justify-between gap-2 py-1.5 text-xs">
          <dt className="truncate text-muted-foreground">{field.key}</dt>
          <dd className="m-0 shrink-0 font-mono text-[11.5px] font-medium text-foreground tabular-nums">
            {field.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export const StepPayloadPane = (props: StepPayloadPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot={`agent-step-${props.kind}-pane`}
    className="flex flex-col border-b border-border/60 bg-card px-4 py-3.5 last:border-b-0"
  >
    <StepPayloadHeader
      kind={props.kind}
      heading={props.heading}
      payload={props.payload}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <StepPayloadSummaryFields payload={props.payload} />
    <div className="mt-2.5 flex flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {props.labels.rawPreviewHeading}
      </p>
      <pre className={agentStepCodeBlockClass}>{props.payload.rawPreview}</pre>
    </div>
  </section>
);
