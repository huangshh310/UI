"use client";

/**
 * AgentStepInspectorScreen 异常条目「追问原因」交互诊断说明展板。
 */
import { Sparkles } from "lucide-react";
import type {
  AgentStepInspectorLabels,
  AgentStepItem,
} from "./agent-step-inspector-screen.types.js";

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
      className="space-y-2 rounded-xl border border-warning bg-warning/14 p-3 text-xs"
    >
      <div className="flex items-center gap-1.5 font-semibold text-warning">
        <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{labels.whyPanelTitle}</span>
      </div>
      <p className="m-0 leading-relaxed text-foreground">
        {explanation?.summary ?? labels.defaultWhySummary}
      </p>
      <div className="rounded-lg border border-border bg-card p-2.5">
        <p className="m-0 text-[11px] font-semibold text-muted-foreground">
          {labels.whyRootCauseLabel}
        </p>
        <p className="mt-1 mb-0 text-xs text-foreground">
          {explanation?.rootCause ?? item.errorReason ?? labels.defaultWhySummary}
        </p>
      </div>
      {explanation && explanation.evidence.length > 0 && (
        <div className="rounded-lg border border-border bg-card p-2.5">
          <p className="m-0 text-[11px] font-semibold text-muted-foreground">
            {labels.whyEvidenceLabel}
          </p>
          <ul className="mt-1 mb-0 flex list-none flex-col gap-1 p-0 font-mono text-[11px] text-foreground">
            {explanation.evidence.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="m-0 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] text-foreground">
        <span className="font-semibold text-info">{labels.whySuggestedFixLabel}：</span>
        {explanation?.suggestedFix ?? labels.defaultWhyFix}
      </p>
    </div>
  );
};
