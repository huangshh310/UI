"use client";

/**
 * AgentStepInspectorScreen 右侧选中条目详情与异常「追问原因」交互诊断说明展板。
 */
import { AlertTriangle, CheckCircle2, HelpCircle, RotateCw, Sparkles } from "lucide-react";
import { formatStepNumber } from "./agent-step-inspector-screen.a-model.js";
import type {
  AgentStepInspectorLabels,
  AgentStepItem,
} from "./agent-step-inspector-screen.types.js";
import {
  agentStepCodeBlockClass,
  agentStepItemStatusBadgeVariants,
  agentStepPrimaryButtonClass,
  agentStepSecondaryButtonClass,
} from "./agent-step-inspector-screen.variants.js";

export interface StepWhyPanelProps {
  item: AgentStepItem;
  labels: AgentStepInspectorLabels;
}

export const StepWhyPanel = ({ item, labels }: StepWhyPanelProps) => {
  const explanation = item.whyExplanation;
  return (
    <div
      data-slot="agent-step-why-panel"
      data-item-id={item.id}
      className="flex flex-col divide-y divide-border/50 rounded-xl bg-card text-xs shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-col gap-1.5 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-warning">
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.whyPanelTitle}</span>
        </div>
        <p className="m-0 leading-relaxed text-foreground">
          {explanation?.summary ?? labels.defaultWhySummary}
        </p>
      </div>
      <div className="flex flex-col gap-1 px-3 py-2.5">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.whyRootCauseLabel}
        </p>
        <p className="m-0 text-xs text-foreground">
          {explanation?.rootCause ?? item.errorReason ?? labels.defaultWhySummary}
        </p>
      </div>
      {explanation && explanation.evidence.length > 0 && (
        <div className="flex flex-col gap-1.5 px-3 py-2.5">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">
            {labels.whyEvidenceLabel}
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
            {explanation.evidence.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="m-0 px-3 py-2 text-[11.5px] text-foreground">
        <span className="font-semibold text-info">{labels.whySuggestedFixLabel}：</span>
        {explanation?.suggestedFix ?? labels.defaultWhyFix}
      </p>
    </div>
  );
};

export interface StepItemInspectorSectionProps {
  item: AgentStepItem;
  isRetried: boolean;
  isWhyOpen: boolean;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onAskWhy: (item: AgentStepItem) => void;
  onRerunItem: (item: AgentStepItem) => void;
}

const StepItemFailureActions = ({
  item,
  isRetried,
  isWhyOpen,
  labels,
  onAskWhy,
  onRerunItem,
}: Pick<
  StepItemInspectorSectionProps,
  "item" | "isRetried" | "isWhyOpen" | "labels" | "onAskWhy" | "onRerunItem"
>) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <button
      type="button"
      aria-expanded={isWhyOpen}
      data-slot="agent-step-ask-why"
      onClick={() => onAskWhy(item)}
      className={agentStepSecondaryButtonClass}
    >
      <HelpCircle className="size-3.5" aria-hidden="true" />
      <span>{isWhyOpen ? labels.hideWhyAction : labels.askWhyAction}</span>
    </button>
    <button
      type="button"
      data-slot="agent-step-rerun-item"
      onClick={() => onRerunItem(item)}
      className={agentStepPrimaryButtonClass}
    >
      <RotateCw className="size-3.5" aria-hidden="true" />
      <span>{isRetried ? labels.rerunDoneLabel : labels.rerunItemAction}</span>
    </button>
  </div>
);

const resolveInspectorStatusText = (
  status: "passed" | "failed" | "retried",
  labels: AgentStepInspectorLabels,
): string => {
  if (status === "retried") return labels.itemRetried;
  return status === "passed" ? labels.itemPassed : labels.itemFailed;
};

const StepItemDetailHeader = (
  props: StepItemInspectorSectionProps & { effectiveStatus: "passed" | "failed" | "retried" },
) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      {props.effectiveStatus === "failed" ? (
        <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      )}
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground">
        {props.item.id}
      </span>
      <span className={agentStepItemStatusBadgeVariants({ status: props.effectiveStatus })}>
        {resolveInspectorStatusText(props.effectiveStatus, props.labels)}
      </span>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {props.labels.durationLabel(formatStepNumber(props.item.durationMs, props.formatValue))}
      </span>
    </div>
    {props.item.status === "failed" && (
      <StepItemFailureActions
        item={props.item}
        isRetried={props.isRetried}
        isWhyOpen={props.isWhyOpen}
        labels={props.labels}
        onAskWhy={props.onAskWhy}
        onRerunItem={props.onRerunItem}
      />
    )}
  </div>
);

const StepItemTransformGrid = ({
  item,
  labels,
}: Pick<StepItemInspectorSectionProps, "item" | "labels">) => (
  <div className="grid grid-cols-1 gap-3 @[600px]:grid-cols-2">
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.inputSnippetLabel}
      </p>
      <pre className={agentStepCodeBlockClass}>{item.inputPreview}</pre>
    </div>
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.transformedOutputLabel}
      </p>
      <pre className={agentStepCodeBlockClass}>{item.transformedOutput}</pre>
    </div>
  </div>
);

export const StepItemInspectorSection = (props: StepItemInspectorSectionProps) => {
  const effectiveStatus = props.isRetried ? "retried" : props.item.status;
  const showErrorControls = props.item.status === "failed";

  return (
    <div
      data-slot="agent-step-item-detail"
      data-item-id={props.item.id}
      data-status={effectiveStatus}
      className="flex flex-col gap-3 border-b border-border/60 bg-card px-4 py-3.5"
    >
      <StepItemDetailHeader {...props} effectiveStatus={effectiveStatus} />
      <StepItemTransformGrid item={props.item} labels={props.labels} />
      {showErrorControls && props.item.errorReason && (
        <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs ring-1 ring-inset ring-destructive/25">
          <span className="font-semibold text-destructive">
            {props.labels.errorReasonLabel}
            {props.item.errorCode ? ` (${props.item.errorCode})` : ""}：
          </span>
          <span className="text-foreground">{props.item.errorReason}</span>
        </div>
      )}
      {showErrorControls && props.isWhyOpen && (
        <StepWhyPanel item={props.item} labels={props.labels} />
      )}
    </div>
  );
};
