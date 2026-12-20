"use client";

/**
 * ParallelAttempts：同一任务多路并行尝试的评分优胜面板。尝试数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染进度流光、费用汇总、最优标记、采用切换（受控 / 非受控）与加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, type ReactNode, useId, useMemo, useRef, useState } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import {
  countFinishedAttempts,
  DEFAULT_PARALLEL_ATTEMPTS_LABELS,
  findBestAttemptId,
  formatDefaultCost,
  resolvePickedAttemptId,
  sumAttemptCost,
} from "./parallel-attempts.logic.js";
import { ParallelAttemptRow } from "./parallel-attempts.row.js";
import type {
  ParallelAttemptsItem,
  ParallelAttemptsLabels,
  ParallelAttemptsProps,
} from "./parallel-attempts.types.js";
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
  doneAttempts: readonly ParallelAttemptsItem[],
  btnRefs: React.RefObject<Record<string, HTMLButtonElement | null>>,
  onPick: (attempt: ParallelAttemptsItem) => void,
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

function extractRootProps<TSource>(props: ParallelAttemptsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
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
  title: ReactNode;
  task?: string;
  attempts: readonly ParallelAttemptsItem[] | undefined;
  finishedLabel: string;
  formatCost: (amount: number) => string;
}) {
  const { headingId, title, task, attempts, finishedLabel, formatCost } = props;
  const totalCost = attempts ? sumAttemptCost(attempts) : null;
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
      {attempts && (
        <span data-slot="parallel-attempts-sum">
          <span>
            <b>{countFinishedAttempts(attempts)}</b> / {attempts.length} {finishedLabel}
          </span>
          {totalCost !== null && (
            <span>
              <b>{formatCost(totalCost)}</b>
            </span>
          )}
        </span>
      )}
    </header>
  );
}

function ParallelAttemptsBody(props: {
  headingId: string;
  attempts: readonly ParallelAttemptsItem[];
  bestId: string | null;
  activePickedId: string | null;
  labels: ParallelAttemptsLabels;
  formatCost: (amount: number) => string;
  onPick: (attempt: ParallelAttemptsItem) => void;
}) {
  const { headingId, attempts, bestId, activePickedId, labels, formatCost, onPick } = props;
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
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
          labels={labels}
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

const EMPTY: readonly ParallelAttemptsItem[] = [];

function usePickedAttempt<TSource>(
  props: ParallelAttemptsProps<TSource>,
  attempts: readonly ParallelAttemptsItem[],
) {
  const { picked, defaultPicked = null, onPick } = props;
  const [internalPicked, setInternalPicked] = useState<string | null>(defaultPicked);
  const bestId = useMemo(() => findBestAttemptId(attempts), [attempts]);
  const activePickedId = resolvePickedAttemptId(attempts, picked, internalPicked, bestId);
  const handlePick = (attempt: ParallelAttemptsItem) => {
    if (picked === undefined) setInternalPicked(attempt.id);
    onPick?.(attempt);
  };
  return { bestId, activePickedId, handlePick };
}

interface RegionProps<TSource> {
  props: ParallelAttemptsProps<TSource>;
  attempts: readonly ParallelAttemptsItem[];
  status: DataStatus;
  headingId: string;
  labels: ParallelAttemptsLabels;
  formatCost: (amount: number) => string;
}

function ParallelAttemptsRegion<TSource>({
  props,
  attempts,
  status,
  headingId,
  labels,
  formatCost,
}: RegionProps<TSource>) {
  const { bestId, activePickedId, handlePick } = usePickedAttempt(props, attempts);
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      <ParallelAttemptsBody
        headingId={headingId}
        attempts={attempts}
        bestId={bestId}
        activePickedId={activePickedId}
        labels={labels}
        formatCost={formatCost}
        onPick={handlePick}
      />
    </DataState>
  );
}

export function ParallelAttempts<TSource = readonly ParallelAttemptsItem[]>(
  props: ParallelAttemptsProps<TSource>,
) {
  const data = useAdaptedData(props);
  const attempts = data ?? EMPTY;
  const status = resolveDataStatus(props.status, attempts.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_PARALLEL_ATTEMPTS_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatCost = props.formatCost ?? formatDefaultCost;
  const surface = props.surface ?? "clean";
  const headingId = useId();

  return (
    <div
      data-slot="parallel-attempts"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{parallelAttemptsStyles}</style>
      <ParallelAttemptsHeader
        headingId={headingId}
        title={props.title ?? labels.title(attempts.length)}
        task={props.task}
        attempts={status === "success" ? attempts : undefined}
        finishedLabel={labels.finished}
        formatCost={formatCost}
      />
      <ParallelAttemptsRegion
        props={props}
        attempts={attempts}
        status={status}
        headingId={headingId}
        labels={labels}
        formatCost={formatCost}
      />
    </div>
  );
}
