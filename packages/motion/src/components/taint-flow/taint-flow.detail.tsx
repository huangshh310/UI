"use client";

import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { type AnalyzedStep, resolveStepAppearance } from "./taint-flow.parts.js";
import type { TaintParticipant } from "./taint-flow.types.js";

interface StepDetailProps {
  step: AnalyzedStep;
  actorMap: Map<string, TaintParticipant>;
  guard: string;
  firstTaintStep: number | null;
  taintSourceName: string | null;
  onClose: () => void;
}

function StepSecurityNotes(
  props: Pick<StepDetailProps, "step" | "guard" | "firstTaintStep" | "taintSourceName">,
) {
  const { step, guard, firstTaintStep, taintSourceName } = props;
  return (
    <>
      {step.tainted && firstTaintStep !== null && (
        <p className="m-0 mt-2 text-[11.5px] text-destructive">
          污染源：第 {firstTaintStep} 步 · {taintSourceName}
        </p>
      )}
      {step.blocked && (
        <p className="m-0 mt-1 text-[11.5px] font-medium text-destructive">
          {guard}：{step.blockReason ?? "检测到外部注入指令试图越权执行，已拦截该调用。"}
        </p>
      )}
    </>
  );
}

export function StepDetailCard(props: StepDetailProps) {
  const { step, actorMap, guard, firstTaintStep, taintSourceName, onClose } = props;
  const fromName = actorMap.get(step.msg.from)?.name ?? step.msg.from;
  const toName = actorMap.get(step.msg.to)?.name ?? step.msg.to;
  const ui = resolveStepAppearance(step);

  return (
    <div className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-card-foreground">
            第 {step.stepNum} 步 · {fromName} → {toName}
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
          aria-label="关闭步骤详情"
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
      <StepSecurityNotes
        step={step}
        guard={guard}
        firstTaintStep={firstTaintStep}
        taintSourceName={taintSourceName}
      />
    </div>
  );
}
