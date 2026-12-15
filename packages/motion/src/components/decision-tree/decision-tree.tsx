"use client";
import { cn } from "@matt-ui/utils";
import { GitFork, Bot, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Branch, Instruction } from "./decision-tree.branches.js";
import { TreeLines } from "./decision-tree.lines.js";
import { useTree } from "./decision-tree.state.js";
import type { DecisionTreeProps, TreeDecision } from "./decision-tree.types.js";
import {
  decisionTreeVariants,
  branchAction,
  branchBox,
  branchKey,
} from "./decision-tree.variants.js";

function QuestionCard({ decision, question }: { decision: TreeDecision; question: string }) {
  const { risk, model, context, agent, icon } = decision;
  return (
    <div
      data-tree-root=""
      className={cn(branchBox, "px-4 pt-3.5 pb-[15px] [overflow-wrap:anywhere]")}
    >
      {risk && risk !== "low" && (
        <span
          className={cn(
            "absolute bottom-full left-0.5 mb-1.5 rounded-sm px-[7px] text-[11.5px] leading-5 font-medium first-letter:uppercase",
            risk === "high" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
          )}
        >
          {risk} risk
        </span>
      )}
      <div className="mb-2.5 flex items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-md bg-card shadow-xs ring-1 ring-border"
        >
          {icon ?? <Bot size={15} />}
        </span>
        <div className="grid min-w-0 gap-px">
          <span className="truncate font-medium">{agent}</span>
          {model && (
            <span className="truncate text-xs leading-4 text-muted-foreground">{model}</span>
          )}
        </div>
      </div>
      <strong className="block text-[13.5px] leading-5 font-medium text-balance @min-[640px]/tree:max-w-[18ch]">
        {question}
      </strong>
      {context && (
        <div className="mt-1.5 text-xs leading-[17px] text-pretty text-muted-foreground">
          {context}
        </div>
      )}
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
function TreePager({ count, index }: Pick<NavProps, "count" | "index">) {
  return (
    <span className="order-last flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("size-[5px] rounded-full bg-foreground/15", i === index && "bg-foreground")}
        />
      ))}
      <span className="sr-only @min-[420px]/tree:not-sr-only @min-[420px]/tree:ml-1.5">
        {index + 1} of {count}
      </span>
    </span>
  );
}
function TreeNav({ title, count, index, step, busy }: NavProps) {
  const arrow = cn(
    branchAction,
    "size-6 justify-center opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
  );
  return (
    <div className="group/nav flex h-5 items-center gap-2">
      <GitFork aria-hidden size={16} className="rotate-90 text-trail" />
      <span className="truncate font-medium">{title}</span>
      <span className="mr-auto truncate text-xs text-muted-foreground @max-[310px]/tree:sr-only">
        {count} waiting for you
      </span>
      {count > 1 && (
        <>
          <button
            type="button"
            disabled={busy}
            className={cn(arrow, "ml-auto shrink-0")}
            aria-label="Previous decision"
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <TreePager count={count} index={index} />
          <button
            type="button"
            disabled={busy}
            className={cn(arrow, "-ml-1 shrink-0")}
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

type TreeState = ReturnType<typeof useTree>;
function TreeHint({ nested, total, count }: { nested: boolean; total: number; count: number }) {
  return (
    <div className="mt-3 flex h-5 items-center gap-1.5 text-xs text-muted-foreground @min-[640px]/tree:mt-4">
      {nested ? "Then" : "Pick a branch"}
      <kbd className={branchKey}>1</kbd>–<kbd className={branchKey}>{total}</kbd>
      {!nested && count > 1 && (
        <>
          · next
          <kbd className={branchKey}>
            <ArrowRight aria-hidden size={11} />
          </kbd>
        </>
      )}
    </div>
  );
}
function TreeBody({ state, allowOther }: { state: TreeState; allowOther: boolean }) {
  const { decision, question, active, selected, job, path } = state;
  const reduced = useReducedMotion();
  if (!decision || !question) return null;
  const next = selected === undefined ? undefined : question.options[selected]?.next;
  return (
    <div className="pt-10 pb-2 @min-[640px]/tree:pt-11">
      <motion.div
        key={decision.id + ":" + path.slice(0, -1).join("/")}
        initial={reduced ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-x-7 gap-y-[18px] @min-[640px]/tree:grid-cols-[27%_minmax(0,1fr)]"
      >
        <TreeLines active={selected ?? active} selected={selected} />
        <QuestionCard decision={decision} question={question.question} />
        <div
          className={cn(
            "grid min-w-0 gap-3.5 pl-[26px] @min-[640px]/tree:pl-0",
            next && "[&>[data-tree-branch]:not([data-selected-branch])]:invisible",
          )}
        >
          {question.options.map((option, index) => (
            <Branch key={index} {...state} busy={job.busy} option={option} index={index} />
          ))}
          {allowOther && <Instruction {...state} busy={job.busy} index={question.options.length} />}
        </div>
      </motion.div>
      <TreeHint
        nested={!!next}
        total={next ? next.options.length : question.options.length + Number(allowOther)}
        count={state.queue.count}
      />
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
  const { root, queue, job, step, onKeyDownCapture } = state;
  return (
    <div
      {...props}
      ref={root}
      className={cn(decisionTreeVariants, className)}
      data-slot="decision-tree"
      onKeyDownCapture={onKeyDownCapture}
    >
      <TreeNav {...queue} title={title} step={step} busy={job.busy} />
      <TreeBody state={state} allowOther={allowOther} />
      {job.error && (
        <div role="alert" className="mt-3 text-destructive">
          {job.error}
        </div>
      )}
      <output className="block text-xs text-muted-foreground not-empty:mt-3">
        {job.busy
          ? "Sending…"
          : job.receipt && (
              <>
                <span>{job.receipt.name} · Sent</span>
                <span className="mt-1 block text-card-foreground">{job.receipt.answer}</span>
              </>
            )}
      </output>
    </div>
  );
}
