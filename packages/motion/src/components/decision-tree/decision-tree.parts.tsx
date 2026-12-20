"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Bot, ChevronLeft, ChevronRight, GitFork } from "lucide-react";
import type { ReactNode } from "react";
import type { DecisionTreeItem, DecisionTreeLabels } from "./decision-tree.types.js";
import { branchAction, branchBox, branchKey } from "./decision-tree.variants.js";

function RiskBadge({
  risk,
  labels,
}: {
  risk?: DecisionTreeItem["risk"];
  labels: DecisionTreeLabels;
}) {
  const text = risk === "high" ? labels.riskHigh : risk === "medium" ? labels.riskMedium : "";
  if (!text) return null;
  return (
    <span
      className={cn(
        "absolute bottom-full left-0.5 mb-1.5 rounded-sm px-[7px] text-[11.5px] leading-5 font-medium",
        risk === "high" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
      )}
    >
      {text}
    </span>
  );
}

export function QuestionCard({
  decision,
  question,
  labels,
}: {
  decision: DecisionTreeItem;
  question: string;
  labels: DecisionTreeLabels;
}) {
  const { risk, model, context, agent, icon } = decision;
  return (
    <div
      data-slot="decision-tree-question"
      data-tree-root=""
      className={cn(branchBox, "px-4 pt-3.5 pb-[15px] [overflow-wrap:anywhere]")}
    >
      <RiskBadge risk={risk} labels={labels} />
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

export interface TreeNavProps {
  titleId: string;
  title: ReactNode;
  showCount: boolean;
  count: number;
  index: number;
  step: (n: number) => void;
  busy: boolean;
  labels: DecisionTreeLabels;
}

function TreePager({ count, index, labels }: Pick<TreeNavProps, "count" | "index" | "labels">) {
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
        {labels.pagerPosition(index + 1, count)}
      </span>
    </span>
  );
}

export function TreeNav(p: TreeNavProps) {
  const arrow = cn(
    branchAction,
    "size-6 justify-center opacity-0 group-hover/nav:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
  );
  return (
    <div data-slot="decision-tree-nav" className="group/nav flex h-5 items-center gap-2">
      <GitFork aria-hidden size={16} className="rotate-90 text-trail" />
      <span id={p.titleId} className="truncate font-medium">
        {p.title}
      </span>
      {p.showCount && (
        <span className="mr-auto truncate text-xs text-muted-foreground @max-[310px]/tree:sr-only">
          {p.labels.waitingCount(p.count)}
        </span>
      )}
      {p.showCount && p.count > 1 && (
        <>
          <button
            type="button"
            disabled={p.busy}
            className={cn(arrow, "ml-auto shrink-0")}
            aria-label={p.labels.previousDecision}
            onClick={() => p.step(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <TreePager count={p.count} index={p.index} labels={p.labels} />
          <button
            type="button"
            disabled={p.busy}
            className={cn(arrow, "-ml-1 shrink-0")}
            aria-label={p.labels.nextDecision}
            onClick={() => p.step(1)}
          >
            <ChevronRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}

export function TreeHint({
  nested,
  total,
  count,
  labels,
}: {
  nested: boolean;
  total: number;
  count: number;
  labels: DecisionTreeLabels;
}) {
  return (
    <div className="mt-3 flex h-5 items-center gap-1.5 text-xs text-muted-foreground @min-[640px]/tree:mt-4">
      {nested ? labels.hintThen : labels.hintPick}
      <kbd className={branchKey}>1</kbd>–<kbd className={branchKey}>{total}</kbd>
      {!nested && count > 1 && (
        <>
          · {labels.hintNext}
          <kbd className={branchKey}>
            <ArrowRight aria-hidden size={11} />
          </kbd>
        </>
      )}
    </div>
  );
}
