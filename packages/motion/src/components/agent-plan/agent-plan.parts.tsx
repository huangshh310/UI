import { cn } from "@matt-ui/utils";
import { Check, Clock, ListTodo, Play, Plus, RotateCw, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { PlanSpokeSpinner } from "./agent-plan.art.js";
import { formatTotalSeconds } from "./agent-plan.model.js";
import { useElapsedClock } from "./agent-plan.state.js";
import type { AgentPlanStatus, PlanStep } from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

export function PlanHeader({
  title,
  count,
  estimate,
  isDraft,
}: {
  title: string;
  count: number;
  estimate?: string;
  isDraft: boolean;
}) {
  return (
    <header>
      <div className={planStyles.meta}>
        <span className="inline-flex items-center gap-1.5">
          <ListTodo className="size-3.5" aria-hidden="true" />
          <span>计划 · {count} 个步骤</span>
        </span>
        {isDraft && estimate ? (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="size-3.5" aria-hidden="true" />
            <span>{estimate}</span>
          </span>
        ) : null}
      </div>
      <h2 className={planStyles.title}>{title}</h2>
    </header>
  );
}

export function PlanAddRow({
  isDraft,
  onAdd,
}: {
  isDraft: boolean;
  onAdd: (title: string) => boolean;
}) {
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
          placeholder="添加步骤"
          aria-label="添加步骤"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          className={planStyles.addInput}
        />
      </div>
    </motion.div>
  );
}

function DraftFooter({
  steps,
  onRun,
  onCancel,
}: {
  steps: readonly PlanStep[];
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  return (
    <footer className={planStyles.footer}>
      <span className="text-xs text-muted-foreground @max-[400px]:hidden">
        拖动排序 · 双击重命名
      </span>
      <div className="ml-auto flex items-center gap-1.5">
        {onCancel ? (
          <button type="button" onClick={onCancel} className={planStyles.cancelBtn}>
            取消
          </button>
        ) : null}
        {onRun ? (
          <button
            type="button"
            disabled={steps.length === 0}
            onClick={() => onRun([...steps])}
            className={planStyles.runBtn}
          >
            <span>运行计划</span>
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
  onRun,
}: {
  steps: readonly PlanStep[];
  failedIndex: number;
  onRun?: (steps: PlanStep[]) => void;
}) {
  return (
    <footer className={planStyles.footer}>
      {failedIndex >= 0 ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeFailed, "size-4")}
            aria-hidden="true"
          >
            <X className="size-2.5 stroke-[2.5]" />
          </span>
          <span>第 {failedIndex + 1} 步失败</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span
            className={cn(planStyles.badgeBase, planStyles.badgeDone, "size-4")}
            aria-hidden="true"
          >
            <Check className="size-2.5 stroke-[2.5]" />
          </span>
          <span>已完成 · 共 {steps.length} 步</span>
        </span>
      )}
      {onRun ? (
        <button
          type="button"
          onClick={() => onRun([...steps])}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-muted px-2.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCw className="size-3" aria-hidden="true" />
          <span>重新运行</span>
        </button>
      ) : null}
    </footer>
  );
}

export function PlanFooter({
  status,
  steps,
  activePos,
  failedIndex,
  onRun,
  onCancel,
}: {
  status: AgentPlanStatus;
  steps: readonly PlanStep[];
  activePos: number;
  failedIndex: number;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
}) {
  const totalMs = useElapsedClock(status === "running");
  if (status === "draft") return <DraftFooter steps={steps} onRun={onRun} onCancel={onCancel} />;
  if (status === "done")
    return <DoneFooter steps={steps} failedIndex={failedIndex} onRun={onRun} />;
  return (
    <footer className={planStyles.footer}>
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <PlanSpokeSpinner className="size-3.5" />
        <span>
          运行中 · 第 {activePos} / {steps.length} 步
        </span>
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatTotalSeconds(totalMs)}
      </span>
    </footer>
  );
}
