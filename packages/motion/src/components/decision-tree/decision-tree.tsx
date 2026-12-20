"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import { Branch, Instruction } from "./decision-tree.branches.js";
import { TreeLines } from "./decision-tree.lines.js";
import { QuestionCard, TreeHint, TreeNav } from "./decision-tree.parts.js";
import { DEFAULT_DECISION_TREE_LABELS, useTree } from "./decision-tree.state.js";
import type {
  DecisionTreeBaseProps,
  DecisionTreeData,
  DecisionTreeItem,
  DecisionTreeLabels,
  DecisionTreeProps,
} from "./decision-tree.types.js";
import { decisionTreeVariants } from "./decision-tree.variants.js";

const NO_DECISIONS: readonly DecisionTreeItem[] = [];

function stripTreeProps<TSource>(raw: DecisionTreeProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onChoose: _onChoose,
    ref: _ref,
    allowOther: _allowOther,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

type TreeState = ReturnType<typeof useTree>;

function TreeBranchesList({
  state,
  labels,
  hasNext,
}: {
  state: TreeState;
  labels: DecisionTreeLabels;
  hasNext: boolean;
}) {
  const { question, job, canOther } = state;
  if (!question) return null;
  return (
    <div
      data-slot="decision-tree-branches"
      className={cn(
        "grid min-w-0 gap-3.5 pl-[26px] @min-[640px]/tree:pl-0",
        hasNext && "[&>[data-tree-branch]:not([data-selected-branch])]:invisible",
      )}
    >
      {question.options.map((option, index) => (
        <Branch
          key={index}
          {...state}
          busy={job.busy}
          option={option}
          index={index}
          labels={labels}
        />
      ))}
      {canOther && (
        <Instruction {...state} busy={job.busy} index={question.options.length} labels={labels} />
      )}
    </div>
  );
}

function TreeBody({ state, labels }: { state: TreeState; labels: DecisionTreeLabels }) {
  const { decision, question, active, selected, path, canOther } = state;
  const reduced = useReducedMotion();
  if (!decision || !question) {
    return (
      <p
        data-slot="decision-tree-resolved"
        className="m-0 py-6 text-center text-xs text-muted-foreground"
      >
        {labels.allResolved}
      </p>
    );
  }
  const next = selected === undefined ? undefined : question.options[selected]?.next;
  return (
    <div data-slot="decision-tree-body" className="pt-10 pb-2 @min-[640px]/tree:pt-11">
      <motion.div
        key={decision.id + ":" + path.slice(0, -1).join("/")}
        initial={reduced ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-x-7 gap-y-[18px] @min-[640px]/tree:grid-cols-[27%_minmax(0,1fr)]"
      >
        <TreeLines active={selected ?? active} selected={selected} />
        <QuestionCard decision={decision} question={question.question} labels={labels} />
        <TreeBranchesList state={state} labels={labels} hasNext={Boolean(next)} />
      </motion.div>
      <TreeHint
        nested={Boolean(next)}
        total={next ? next.options.length : question.options.length + Number(canOther)}
        count={state.queue.count}
        labels={labels}
      />
    </div>
  );
}

function TreeFooter({ job, labels }: { job: TreeState["job"]; labels: DecisionTreeLabels }) {
  return (
    <>
      {job.error && (
        <div role="alert" data-slot="decision-tree-error" className="mt-3 text-destructive">
          {job.error}
        </div>
      )}
      <output
        data-slot="decision-tree-receipt"
        className="block text-xs text-muted-foreground not-empty:mt-3"
      >
        {job.busy
          ? labels.sending
          : job.receipt && (
              <>
                <span>{labels.sentReceipt(job.receipt.name)}</span>
                <span className="mt-1 block text-card-foreground">{job.receipt.answer}</span>
              </>
            )}
      </output>
    </>
  );
}

function TreeDataRegion({
  raw,
  status,
  state,
  labels,
}: {
  raw: DecisionTreeBaseProps;
  status: DataStatus;
  state: TreeState;
  labels: DecisionTreeLabels;
}) {
  return (
    <div className={cn(status !== "success" && "mt-4")}>
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <TreeBody state={state} labels={labels} />
      </DataState>
    </div>
  );
}

export function DecisionTree<TSource = DecisionTreeData>(raw: DecisionTreeProps<TSource>) {
  const { ref, ...withoutRef } = raw;
  const decisions = useAdaptedData(raw) ?? NO_DECISIONS;
  const status = resolveDataStatus(raw.status, decisions.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_DECISION_TREE_LABELS, ...raw.labels }), [raw.labels]);
  const titleId = useId();
  const state = useTree(
    {
      decisions,
      activeId: raw.activeId,
      defaultActiveId: raw.defaultActiveId,
      onActiveIdChange: raw.onActiveIdChange,
      onChoose: raw.onChoose,
      allowOther: raw.allowOther ?? true,
      submitErrorLabel: labels.submitError,
    },
    ref,
  );
  const { root, queue, job, step, onKeyDownCapture } = state;
  const settled = status === "success";

  return (
    <div
      {...stripTreeProps(withoutRef)}
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionTreeVariants, raw.className)}
      data-slot="decision-tree"
      data-status={status}
      onKeyDownCapture={settled ? onKeyDownCapture : undefined}
    >
      <TreeNav
        {...queue}
        titleId={titleId}
        title={raw.title ?? labels.title}
        showCount={settled}
        step={step}
        busy={job.busy}
        labels={labels}
      />
      <TreeDataRegion raw={raw} status={status} state={state} labels={labels} />
      {settled && <TreeFooter job={job} labels={labels} />}
    </div>
  );
}
