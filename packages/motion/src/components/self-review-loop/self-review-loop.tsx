"use client";

/**
 * SelfReviewLoop：起草代理与评审代理多轮迭代的同心螺旋闭环卡片。
 * 轮次数据由使用者提供（data，可经 adapter 转换），组件负责渲染螺旋评分、轮次列表、
 * 通过/上限状态以及加载、空、错误状态；轮次点击经 onRoundSelect 回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import {
  DEFAULT_SELF_REVIEW_LOOP_LABELS,
  resolveReviewConfig,
  resolveStatusSummary,
  type ReviewView,
} from "./self-review-loop.model.js";
import { RoundsListPanel } from "./self-review-loop.parts.js";
import { SpiralMeter } from "./self-review-loop.spiral.js";
import type {
  SelfReviewLoopBaseProps,
  SelfReviewLoopItem,
  SelfReviewLoopProps,
} from "./self-review-loop.types.js";
import { srlBody, srlFrame, srlHeader, srlRoot } from "./self-review-loop.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SelfReviewLoopProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    writer: _writer,
    critic: _critic,
    threshold: _threshold,
    maxRounds: _maxRounds,
    task: _task,
    title: _title,
    surface: _surface,
    formatValue: _formatValue,
    labels: _labels,
    onRoundSelect: _onRoundSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_ROUNDS: readonly SelfReviewLoopItem[] = [];

interface SectionProps {
  props: SelfReviewLoopBaseProps;
  rounds: readonly SelfReviewLoopItem[];
  status: DataStatus;
  view: ReviewView;
}

function ReviewHeader({ props, rounds, status, view }: SectionProps) {
  const summary = resolveStatusSummary(rounds, view.threshold, view.maxRounds, view.labels);
  const statusTone = summary.passed
    ? "text-success"
    : summary.exhausted
      ? "text-destructive"
      : "text-muted-foreground";
  return (
    <div data-slot="self-review-loop-header" className={srlHeader}>
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="text-[13.5px] leading-5 font-semibold text-card-foreground">
          {props.title ?? view.labels.title}
        </span>
        {props.task && <span className="truncate text-xs text-muted-foreground">{props.task}</span>}
      </div>
      {status === "success" && (
        <span
          aria-live="polite"
          data-slot="self-review-loop-status"
          className={cn("shrink-0 text-xs font-medium tabular-nums", statusTone)}
        >
          {summary.text}
        </span>
      )}
    </div>
  );
}

function ReviewBody({ props, rounds, view }: Omit<SectionProps, "status">) {
  const summary = resolveStatusSummary(rounds, view.threshold, view.maxRounds, view.labels);
  return (
    <div data-slot="self-review-loop-body" className={srlBody}>
      <SpiralMeter
        rounds={rounds}
        maxRounds={view.maxRounds}
        threshold={view.threshold}
        writerColor={view.writerColor}
        criticColor={view.criticColor}
        latestScore={summary.latestScore}
        passed={summary.passed}
        view={view}
      />
      <RoundsListPanel rounds={rounds} view={view} onRoundSelect={props.onRoundSelect} />
    </div>
  );
}

export function SelfReviewLoop<TSource = readonly SelfReviewLoopItem[]>(
  props: SelfReviewLoopProps<TSource>,
) {
  const data = useAdaptedData(props);
  const rounds = data ?? EMPTY_ROUNDS;
  const status = resolveDataStatus(props.status, rounds.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_SELF_REVIEW_LOOP_LABELS, ...props.labels }),
    [props.labels],
  );
  const view = resolveReviewConfig(props, labels);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="self-review-loop"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(srlRoot, props.className)}
    >
      <div className={srlFrame}>
        <ReviewHeader props={props} rounds={rounds} status={status} view={view} />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
          className="m-4"
        >
          <ReviewBody props={props} rounds={rounds} view={view} />
        </DataState>
      </div>
    </div>
  );
}
