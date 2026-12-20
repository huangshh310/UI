import { cn } from "@matt-ui/utils";
import { Check, RotateCw, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { AgentPlanLabels, PlanStep, PlanStepStatus } from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

const SPOKES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export function PlanSpokeSpinner({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("size-4 shrink-0 text-(--plan-blue)", !reduced && "animate-spin", className)}
      style={!reduced ? { animationDuration: "1.1s" } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {SPOKES.map((deg, idx) => (
        <line
          key={deg}
          x1="8"
          y1="2"
          x2="8"
          y2="4.6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity={0.2 + (idx / SPOKES.length) * 0.8}
          transform={`rotate(${deg} 8 8)`}
        />
      ))}
    </svg>
  );
}

export function PlanStepBadge({
  index,
  status,
  isDraft,
}: {
  index: number;
  status: PlanStepStatus;
  isDraft: boolean;
}) {
  if (isDraft || status === "pending") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgePending)} aria-hidden="true">
        {index + 1}
      </span>
    );
  }
  if (status === "done") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgeDone)} aria-hidden="true">
        <Check className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className={cn(planStyles.badgeBase, planStyles.badgeFailed)} aria-hidden="true">
        <X className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span
      className="relative z-10 flex size-6 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <PlanSpokeSpinner />
    </span>
  );
}

export function StepTitleEditor({
  title,
  labels,
  onSave,
  onCancel,
}: {
  title: string;
  labels: AgentPlanLabels;
  onSave: (value: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);
  return (
    <input
      ref={inputRef}
      type="text"
      aria-label={labels.renameStep(title)}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => onSave(value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          onSave(value);
        } else if (e.key === "Escape") {
          e.preventDefault();
          onCancel();
        }
      }}
      className="h-6 w-full rounded-md border-0 bg-muted/80 px-1.5 text-[13.5px] font-semibold text-foreground ring-1 ring-ring outline-none"
    />
  );
}

export function StepErrorBox({
  step,
  labels,
  onStepRetry,
}: {
  step: PlanStep;
  labels: AgentPlanLabels;
  onStepRetry?: (id: string) => void;
}) {
  return (
    <div className="mt-1.5">
      {step.error ? <p className="m-0 text-xs text-destructive">{step.error}</p> : null}
      {onStepRetry ? (
        <button type="button" onClick={() => onStepRetry(step.id)} className={planStyles.retryBtn}>
          <RotateCw className="size-3" aria-hidden="true" />
          <span>{labels.retryFromHere}</span>
        </button>
      ) : null}
    </div>
  );
}
