"use client";

import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import type { AnalyzedStep } from "./taint-flow.model.js";
import { resolveStepAppearance } from "./taint-flow.parts.js";
import type { TaintFlowLabels, TaintParticipant } from "./taint-flow.types.js";

interface StepDetailProps {
  step: AnalyzedStep;
  actorMap: Map<string, TaintParticipant>;
  guard: string;
  firstTaintStep: number | null;
  taintSourceName: string | null;
  labels: TaintFlowLabels;
  onClose: () => void;
}

function StepSecurityNotes(
  props: Pick<StepDetailProps, "step" | "guard" | "firstTaintStep" | "taintSourceName" | "labels">,
) {
  const { step, guard, firstTaintStep, taintSourceName, labels } = props;
  return (
    <>
      {step.tainted && firstTaintStep !== null && (
        <p className="m-0 mt-2 text-[11.5px] text-destructive">
          {labels.taintSource(firstTaintStep, taintSourceName ?? "")}
        </p>
      )}
      {step.blocked && (
        <p className="m-0 mt-1 text-[11.5px] font-medium text-destructive">
          {guard}：{step.blockReason ?? labels.blockedReason}
        </p>
      )}
    </>
  );
}

export function StepDetailCard(props: StepDetailProps) {
  const { step, actorMap, labels, onClose } = props;
  const fromName = actorMap.get(step.msg.from)?.name ?? step.msg.from;
  const toName = actorMap.get(step.msg.to)?.name ?? step.msg.to;
  const ui = resolveStepAppearance(step, labels);

  return (
    <div
      data-slot="taint-flow-detail"
      className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-card-foreground">
            {labels.detailHeading(step.stepNum, fromName, toName)}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
              ui.alert ? "bg-destructive/15 text-destructive" : "bg-kept/15 text-success",
            )}
          >
            {ui.badgeText}
          </span>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <p className="m-0 mt-1 text-muted-foreground">{step.msg.label}</p>
      {step.msg.detail && (
        <pre className="m-0 mt-2 overflow-x-auto rounded-lg bg-muted/60 p-2 font-mono text-[11px] leading-5 text-card-foreground">
          {step.msg.detail}
        </pre>
      )}
      <StepSecurityNotes {...props} />
    </div>
  );
}
