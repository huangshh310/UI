"use client";
import { cn } from "@matt-ui/utils";
import { GitFork, Bot, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Branch, Instruction } from "./decision-tree.branches.js";
import { useTree } from "./decision-tree.state.js";
import type { DecisionTreeProps, TreeDecision } from "./decision-tree.types.js";
import { decisionTreeVariants, branchAction, branchBox } from "./decision-tree.variants.js";
function QuestionCard({ decision, question }: { decision: TreeDecision; question: string }) {
  const { risk, model, context, agent, icon } = decision;
  return (
    <div
      className={cn(
        branchBox,
        "p-3.5 after:absolute after:top-1/2 after:left-full after:hidden after:h-px after:w-5 after:bg-border @min-[640px]/tree:after:block",
      )}
    >
      {risk && risk !== "low" && (
        <span
          className={cn(
            "absolute bottom-full left-0 mb-2 inline-block rounded-md px-1.5 py-0.5 text-xs capitalize",
            risk === "high" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
          )}
        >
          {risk} risk
        </span>
      )}
      <div className="mb-2 flex items-center gap-1.5">
        {icon ?? <Bot aria-hidden size={15} />}
        <span className="min-w-0 truncate font-medium">{agent}</span>
      </div>
      {model && <div className="mb-2 text-xs text-muted-foreground">{model}</div>}
      <strong className="block font-medium break-words">{question}</strong>
      <div className="mt-1.5 text-xs break-words text-muted-foreground">{context}</div>
    </div>
  );
}
interface NavProps {
  title: string;
  count: number;
  index: number;
  step: (n: number) => void;
  busy: boolean;
}
function TreeNav({ title, count, index, step, busy }: NavProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-2">
      <GitFork aria-hidden size={15} className="text-trail-strong" />
      <span className="font-medium">{title}</span>
      <span className="mr-auto text-xs text-muted-foreground">{count} waiting for you</span>
      {count > 1 && (
        <>
          <button
            type="button"
            disabled={busy}
            className={branchAction}
            aria-label="Previous decision"
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn("size-1.5 rounded-full bg-border", i === index && "bg-foreground")}
              />
            ))}
            {index + 1} of {count}
          </span>
          <button
            type="button"
            disabled={busy}
            className={branchAction}
            aria-label="Next decision"
            onClick={() => step(1)}
          >
            <ChevronRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}
export function DecisionTree({
  decisions,
  allowOther = true,
  onChoose,
  title = "Decisions",
  ref,
  className,
  ...props
}: DecisionTreeProps) {
  const state = useTree({ decisions, allowOther, onChoose, ref });
  const { root, queue, question, decision, job, step, path, onKeyDownCapture } = state;
  const reduced = useReducedMotion();
  return (
    <div
      {...props}
      ref={root}
      className={cn(decisionTreeVariants, className)}
      data-slot="decision-tree"
      onKeyDownCapture={onKeyDownCapture}
    >
      <TreeNav {...queue} title={title} step={step} busy={job.busy} />
      {decision && question && (
        <motion.div
          key={decision.id + ":" + path.length}
          initial={false}
          animate={{ y: reduced ? 0 : [6, 0] }}
          className="grid min-w-0 items-center gap-5 @min-[640px]/tree:grid-cols-[27%_1fr]"
        >
          <QuestionCard decision={decision} question={question.question} />
          <div className="ml-2 min-w-0 border-0 border-l border-solid border-muted-foreground/45 @min-[640px]/tree:ml-0">
            {question.options.map((option, index) => (
              <Branch key={index} {...state} busy={job.busy} option={option} index={index} />
            ))}
            {allowOther && (
              <Instruction {...state} busy={job.busy} index={question.options.length} />
            )}
          </div>
        </motion.div>
      )}
      {question && (
        <div className="mt-4 text-xs text-muted-foreground">
          Pick a branch　1 – {question.options.length + Number(allowOther)}　·　next →
        </div>
      )}
      <TreeResult {...job} />
    </div>
  );
}

function TreeResult(job: {
  error: string;
  busy: boolean;
  receipt?: { name: string; answer?: string };
}) {
  return (
    <>
      {" "}
      {job.error && (
        <div role="alert" className="mt-3 text-destructive">
          {job.error}
        </div>
      )}
      <output className="mt-3 block text-xs text-muted-foreground">
        {job.busy
          ? "Sending…"
          : job.receipt && (
              <>
                <span>{job.receipt.name} · Sent</span>
                <span className="mt-1 block text-card-foreground">{job.receipt.answer}</span>
              </>
            )}
      </output>
    </>
  );
}
