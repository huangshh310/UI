"use client";

import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import {
  countFinishedAttempts,
  findBestAttemptId,
  formatDefaultCost,
  resolvePickedAttemptId,
  sumAttemptCost,
} from "./parallel-attempts.logic.js";
import { ParallelAttemptRow } from "./parallel-attempts.row.js";
import type { ParallelAttempt, ParallelAttemptsProps } from "./parallel-attempts.types.js";
import { parallelAttemptsStyles } from "./parallel-attempts.variants.js";

function ParallelAttemptsMark() {
  return (
    <span data-slot="parallel-attempts-mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1.5" y="2.5" width="9" height="2.4" rx="1.2" fill="currentColor" />
        <rect x="1.5" y="6.8" width="12" height="2.4" rx="1.2" fill="currentColor" opacity="0.55" />
        <rect x="1.5" y="11.1" width="6" height="2.4" rx="1.2" fill="currentColor" opacity="0.3" />
      </svg>
    </span>
  );
}

function stepAttemptFocus(
  event: KeyboardEvent<HTMLButtonElement>,
  currentId: string,
  doneAttempts: readonly ParallelAttempt[],
  btnRefs: React.RefObject<Record<string, HTMLButtonElement | null>>,
  onPick: (attempt: ParallelAttempt) => void,
) {
  const delta =
    event.key === "ArrowDown" || event.key === "ArrowRight"
      ? 1
      : event.key === "ArrowUp" || event.key === "ArrowLeft"
        ? -1
        : 0;
  if (delta === 0 || doneAttempts.length === 0) return;
  event.preventDefault();
  const idx = doneAttempts.findIndex((item) => item.id === currentId);
  const next = doneAttempts[(idx + delta + doneAttempts.length) % doneAttempts.length];
  if (!next) return;
  onPick(next);
  btnRefs.current[next.id]?.focus();
}

function extractRootProps(props: ParallelAttemptsProps) {
  const {
    attempts: _a,
    task: _t,
    title: _ti,
    picked: _p,
    defaultPicked: _dp,
    onPick: _op,
    formatCost: _fc,
    surface: _s,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function ParallelAttemptsHeader(props: {
  headingId: string;
  title: string;
  task?: string;
  finishedCount: number;
  totalCount: number;
  totalCost: number | null;
  formatCost: (amount: number) => string;
}) {
  const { headingId, title, task, finishedCount, totalCount, totalCost, formatCost } = props;
  return (
    <header data-slot="parallel-attempts-bar">
      <ParallelAttemptsMark />
      <span id={headingId} data-slot="parallel-attempts-title" dir="auto">
        {title}
      </span>
      {task && (
        <span data-slot="parallel-attempts-task" dir="auto" title={task}>
          {task}
        </span>
      )}
      <span data-slot="parallel-attempts-sum">
        <span>
          <b>{finishedCount}</b> / {totalCount} 已完成
        </span>
        {totalCost !== null && (
          <span>
            <b>{formatCost(totalCost)}</b>
          </span>
        )}
      </span>
    </header>
  );
}

function ParallelAttemptsBody(props: {
  headingId: string;
  attempts: readonly ParallelAttempt[];
  bestId: string | null;
  activePickedId: string | null;
  formatCost: (amount: number) => string;
  onPick: (attempt: ParallelAttempt) => void;
}) {
  const { headingId, attempts, bestId, activePickedId, formatCost, onPick } = props;
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  if (attempts.length === 0) {
    return (
      <div className="rounded-[10px] bg-muted/50 px-4 py-8 text-center text-[13px] text-muted-foreground">
        暂无并行尝试记录
      </div>
    );
  }
  const doneAttempts = attempts.filter((item) => item.status === "done");
  return (
    <div data-slot="parallel-attempts-panel" role="radiogroup" aria-labelledby={headingId}>
      {attempts.map((attempt, index) => (
        <ParallelAttemptRow
          key={attempt.id}
          attempt={attempt}
          index={index}
          isBest={bestId === attempt.id}
          isPicked={activePickedId === attempt.id}
          isQuiet={activePickedId !== null && activePickedId !== attempt.id}
          formatCost={formatCost}
          onPick={() => onPick(attempt)}
          onKeyDown={(e) => stepAttemptFocus(e, attempt.id, doneAttempts, btnRefs, onPick)}
          onButtonNode={(node) => {
            btnRefs.current[attempt.id] = node;
          }}
        />
      ))}
    </div>
  );
}

export function ParallelAttempts(props: ParallelAttemptsProps) {
  const {
    attempts,
    task,
    title = `Best of ${attempts.length}`,
    picked,
    defaultPicked = null,
    onPick,
    formatCost = formatDefaultCost,
    surface = "clean",
    className,
  } = props;
  const headingId = useId();
  const [internalPicked, setInternalPicked] = useState<string | null>(defaultPicked);
  const bestId = findBestAttemptId(attempts);
  const activePickedId = resolvePickedAttemptId(attempts, picked, internalPicked, bestId);

  const handlePick = (attempt: ParallelAttempt) => {
    if (picked === undefined) setInternalPicked(attempt.id);
    onPick?.(attempt);
  };

  return (
    <div
      data-slot="parallel-attempts"
      data-surface={surface}
      className={cn("font-sans [&_*]:box-border", className)}
      {...extractRootProps(props)}
    >
      <style>{parallelAttemptsStyles}</style>
      <ParallelAttemptsHeader
        headingId={headingId}
        title={title}
        task={task}
        finishedCount={countFinishedAttempts(attempts)}
        totalCount={attempts.length}
        totalCost={sumAttemptCost(attempts)}
        formatCost={formatCost}
      />
      <ParallelAttemptsBody
        headingId={headingId}
        attempts={attempts}
        bestId={bestId}
        activePickedId={activePickedId}
        formatCost={formatCost}
        onPick={handlePick}
      />
    </div>
  );
}
