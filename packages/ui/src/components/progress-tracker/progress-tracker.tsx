"use client";

/**
 * ProgressTracker：白色圆角卡片中的引导式清单。
 * 步骤数据由使用者提供（data，可经 adapter 转换），完成态支持受控（completed）与非受控（defaultCompleted / data[].done）。
 * 顶部进度条随勾选推进、全部完成时变绿并出现庆祝徽章；
 * 圆形勾选框的对勾以 SVG stroke-dashoffset 描边动画画出，完成行文字变淡并画出删除线。
 * 标题与说明在加载 / 空 / 错误状态下保持可见。
 */
import { cn } from "@matt-ui/utils";
import { PartyPopper } from "lucide-react";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { StepRow } from "./progress-tracker.parts.js";
import type {
  ProgressTrackerData,
  ProgressTrackerLabels,
  ProgressTrackerProps,
} from "./progress-tracker.types.js";
import {
  DEFAULT_PROGRESS_TRACKER_LABELS,
  progressTrackerBarVariants,
  progressTrackerVariants,
} from "./progress-tracker.variants.js";
import { useProgressTracker } from "./use-progress-tracker.js";

const NO_ITEMS: ProgressTrackerData = [];

interface TrackerProgress {
  done: number;
  total: number;
  complete: boolean;
}

interface TrackerHeaderProps {
  titleId: string;
  title: string;
  description?: string;
  labels: ProgressTrackerLabels;
  /** 仅成功态提供：渲染计数、徽章与进度条 */
  progress?: TrackerProgress;
}

const TrackerBar = ({
  title,
  labels,
  progress: { done, total, complete },
}: Required<Pick<TrackerHeaderProps, "title" | "labels" | "progress">>) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 进度轨道为定制圆角条，原生 progress 无法在各浏览器保持一致外观
    role="progressbar"
    aria-label={labels.progress(title)}
    aria-valuemin={0}
    aria-valuemax={total}
    aria-valuenow={done}
    aria-valuetext={labels.progressValue(done, total)}
    className="h-1.5 w-full overflow-hidden rounded-full bg-muted dark:bg-white/10"
  >
    <div
      data-slot="progress-tracker-bar"
      className={progressTrackerBarVariants({ complete })}
      style={{ width: `${total === 0 ? 0 : Math.round((done / total) * 100)}%` }}
    />
  </div>
);

const TrackerHeader = ({ titleId, title, description, labels, progress }: TrackerHeaderProps) => (
  <header data-slot="progress-tracker-header" className="flex flex-col gap-3">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2
            id={titleId}
            className="m-0 truncate text-sm font-semibold tracking-tight text-foreground"
          >
            {title}
          </h2>
          {progress?.complete && (
            <span
              data-slot="progress-tracker-badge"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-solid border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success dark:border-success/25 dark:bg-success/12"
            >
              <PartyPopper aria-hidden="true" className="size-2.5" />
              {labels.allDone}
            </span>
          )}
        </div>
        {description && (
          <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {progress && (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {labels.count(progress.done, progress.total)}
        </span>
      )}
    </div>
    {progress && <TrackerBar title={title} labels={labels} progress={progress} />}
  </header>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: ProgressTrackerProps<TSource>) {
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
    description: _description,
    completed: _completed,
    defaultCompleted: _defaultCompleted,
    onCompletedChange: _onCompletedChange,
    autoPlay: _autoPlay,
    intervalMs: _intervalMs,
    labels: _labels,
    onToggle: _onToggle,
    onComplete: _onComplete,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useTrackerModel<TSource>(props: ProgressTrackerProps<TSource>) {
  const items = useAdaptedData(props) ?? NO_ITEMS;
  const status = resolveDataStatus(props.status, items.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_PROGRESS_TRACKER_LABELS, ...props.labels }),
    [props.labels],
  );
  // 非成功态不自动推进，避免在加载或错误时悄悄改写完成态
  const state = useProgressTracker(items, {
    ...props,
    autoPlay: props.autoPlay && status === "success",
  });
  const progress =
    status === "success"
      ? { done: state.doneCount, total: items.length, complete: state.complete }
      : undefined;
  return { items, status, labels, state, progress };
}

export function ProgressTracker<TSource = ProgressTrackerData>(
  props: ProgressTrackerProps<TSource>,
) {
  const titleId = useId();
  const { items, status, labels, state, progress } = useTrackerModel(props);
  return (
    <article
      data-slot="progress-tracker"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(progressTrackerVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <TrackerHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        description={props.description}
        labels={labels}
        progress={progress}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="mt-2"
      >
        <ul data-slot="progress-tracker-list" className="m-0 mt-2 flex list-none flex-col p-0">
          {items.map((item) => (
            <StepRow
              key={item.id}
              step={item}
              done={state.doneSet.has(item.id)}
              complete={state.complete}
              onToggle={() => state.toggle(item.id)}
            />
          ))}
        </ul>
      </DataState>
    </article>
  );
}
