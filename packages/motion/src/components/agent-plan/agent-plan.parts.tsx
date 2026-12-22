import { cn } from "@matt-ui/utils";
import { Check, Clock, ListTodo, Play, Plus, RotateCw, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { PlanSpokeSpinner } from "./agent-plan.art.js";
import { formatPlanCount, formatTotalSeconds } from "./agent-plan.model.js";
import { useElapsedClock } from "./agent-plan.state.js";
import type { AgentPlanLabels, AgentPlanStatus, PlanStep } from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

export function PlanHeader({
  titleId,
  title,
  count,
  estimate,
  isDraft,
  showMeta,
  labels,
  formatValue,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  estimate?: ReactNode;
  isDraft: boolean;
  showMeta: boolean;
  labels: AgentPlanLabels;
  formatValue?: (value: number) => string;
}) {
  return (
    <header data-slot="agent-plan-header">
      {showMeta ? (
        <div className={planStyles.meta}>
          <span className="inline-flex items-center gap-1.5">
            <ListTodo className="size-3.5" aria-hidden="true" />
            <span>{labels.stepCount(formatPlanCount(count, formatValue))}</span>
          </span>
          {isDraft && estimate ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>{estimate}</span>
            </span>
          ) : null}
        </div>
      ) : null}
      <h2 id={titleId} className={planStyles.title}>
        {title}
      </h2>
    </header>
  );
}

interface PlanAddRowProps {
  isDraft: boolean;
  labels: AgentPlanLabels;
  onAdd: (title: string) => boolean;
}

export function PlanAddRow({ isDraft, labels, onAdd }: PlanAddRowProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  const submit = () => {
    if (!onAdd(value)) return;
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <motion.div
      data-slot="agent-plan-add"
      initial={false}
      animate={isDraft ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      inert={!isDraft || undefined}
      className="overflow-hidden"
    >
      <div className="mt-1 flex items-center gap-3 rounded-xl px-1.5 py-1.5 @max-[340px]:gap-2">
        <span
          className="flex size-6 shrink-0 items-center justify-center text-muted-foreground"
          aria-hidden="true"
        >
          <Plus className="size-3.5" />
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          placeholder={labels.addStepPlaceholder}
          aria-label={labels.addStepAriaLabel}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            submit();
          }}
          className={planStyles.addInput}
        />
      </div>
    </motion.div>
  );
}

function DraftFooter({
  steps,
  labels,
  onRun,
  onCancel,
}: {
  steps: readonly PlanStep[];
  labels: AgentPlanLabels;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  return (
    <footer data-slot="agent-plan-footer" className={planStyles.footer}>
      <span className="text-xs text-muted-foreground @max-[400px]:hidden">{labels.draftHint}</span>
      <div className="ml-auto flex items-center gap-1.5">
        {onCancel ? (
          <button type="button" onClick={onCancel} className={planStyles.cancelBtn}>
            {labels.cancel}
          </button>
        ) : null}
        {onRun ? (
          <button
            type="button"
            disabled={steps.length === 0}
            onClick={() => onRun([...steps])}
            className={planStyles.runBtn}
          >
            <span>{labels.run}</span>
            <Play className="size-3 fill-current" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </footer>
  );
}

function DoneFooter({
  steps,
  failedIndex,
  labels,
  onRun,
}: {
  steps: readonly PlanStep[];
  failedIndex: number;
  labels: AgentPlanLabels;
  onRun?: (steps: PlanStep[]) => void;
}) {
  return (
    <footer data-slot="agent-plan-footer" className={planStyles.footer}>
      {failedIndex >= 0 ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeFailed, "size-4")}
            aria-hidden="true"
          >
            <X className="size-2.5 stroke-[2.5]" />
          </span>
          <span>{labels.failedStep(failedIndex + 1)}</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeDone, "size-4")}
            aria-hidden="true"
          >
            <Check className="size-2.5 stroke-[2.5]" />
          </span>
          <span>{labels.completedSummary(steps.length)}</span>
        </span>
      )}
      {onRun ? (
        <button
          type="button"
          onClick={() => onRun([...steps])}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-muted px-2.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RotateCw className="size-3" aria-hidden="true" />
          <span>{labels.rerun}</span>
        </button>
      ) : null}
    </footer>
  );
}

export function PlanFooter({
  phase,
  steps,
  activePos,
  failedIndex,
  labels,
  formatDuration,
  onRun,
  onCancel,
}: {
  phase: AgentPlanStatus;
  steps: readonly PlanStep[];
  activePos: number;
  failedIndex: number;
  labels: AgentPlanLabels;
  formatDuration?: (ms: number) => string;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  const totalMs = useElapsedClock(phase === "running");
  if (phase === "draft") {
    return <DraftFooter steps={steps} labels={labels} onRun={onRun} onCancel={onCancel} />;
  }
  if (phase === "done") {
    return <DoneFooter steps={steps} failedIndex={failedIndex} labels={labels} onRun={onRun} />;
  }
  const elapsedText = formatDuration ? formatDuration(totalMs) : formatTotalSeconds(totalMs);
  return (
    <footer data-slot="agent-plan-footer" className={planStyles.footer}>
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <PlanSpokeSpinner className="size-3.5" />
        <span>{labels.runningProgress(activePos, steps.length)}</span>
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">{elapsedText}</span>
    </footer>
  );
}
