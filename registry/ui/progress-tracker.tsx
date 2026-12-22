// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ProgressTracker：白色圆角卡片中的引导式清单。
 * 步骤数据由使用者提供（data，可经 adapter 转换），完成态支持受控（completed）与非受控（defaultCompleted / data[].done）。
 * 顶部进度条随勾选推进、全部完成时变绿并出现庆祝徽章；
 * 圆形勾选框的对勾以 SVG stroke-dashoffset 描边动画画出，完成行文字变淡并画出删除线。
 * 标题与说明在加载 / 空 / 错误状态下保持可见。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { PartyPopper } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const progressTrackerVariants = cva(
  "w-full rounded-2xl border border-solid border-border bg-card p-5 font-sans text-foreground shadow-sm dark:border-white/10",
);

export const PROGRESS_TRACKER_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const progressTrackerBarVariants = cva(
  "h-full rounded-full transition-[width,background-color] duration-(--ui-duration-slow) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
  {
    variants: {
      complete: {
        true: "bg-success",
        false: "bg-info",
      },
    },
    defaultVariants: { complete: false },
  },
);

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_PROGRESS_TRACKER_LABELS: ProgressTrackerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无步骤",
  title: "上手进度",
  allDone: "全部完成",
  count: (done, total) => `${done}/${total}`,
  progress: (title) => `${title}进度`,
  progressValue: (done, total) => `${done} / ${total} 已完成`,
};
/** 单个清单步骤 */
export interface ProgressTrackerItem {
  /** 稳定标识 */
  id: string;
  /** 步骤标题 */
  label: string;
  /** 补充说明 */
  description?: ReactNode;
  /** 行尾灰色提示小字，如「2 min」 */
  hint?: string;
  /** 业务侧已完成；未提供 completed / defaultCompleted 且用户尚未勾选时据此推导完成态 */
  done?: boolean;
}

/** 组件数据模型：按展示顺序排列的步骤列表 */
export type ProgressTrackerData = readonly ProgressTrackerItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ProgressTrackerLabels extends DataStateLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  /** 全部完成时的庆祝徽章 */
  allDone: string;
  /** 右上角计数 */
  count: (done: number, total: number) => string;
  /** 进度条的可访问名称 */
  progress: (title: string) => string;
  /** 进度条的读屏读数 */
  progressValue: (done: number, total: number) => string;
}

export interface ProgressTrackerBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onToggle" | "children">, DataStatusProps {
  /** 面板标题；省略时取 labels.title */
  title?: string;
  /** 标题下方的说明 */
  description?: string;
  /** 受控的已完成步骤 id 列表 */
  completed?: readonly string[];
  /** 非受控的初始已完成步骤 id 列表；省略时按 data[].done 推导 */
  defaultCompleted?: readonly string[];
  /** 已完成步骤变化时触发（勾选、取消勾选与自动推进） */
  onCompletedChange?: (completed: string[]) => void;
  /** 是否自动逐步完成，默认 false */
  autoPlay?: boolean;
  /** 自动推进间隔，默认 900ms，最小 200ms */
  intervalMs?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProgressTrackerLabels>;
  /** 点击步骤切换完成态时触发 */
  onToggle?: (id: string, done: boolean) => void;
  /** 全部步骤完成时触发一次；取消勾选后再次全部完成会再次触发 */
  onComplete?: () => void;
}

export type ProgressTrackerProps<TSource = ProgressTrackerData> = ProgressTrackerBaseProps &
  DataSourceProps<ProgressTrackerData, TSource>;
const StepCheck = ({ done, complete }: { done: boolean; complete: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-solid transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
      done
        ? cn("text-white", complete ? "border-success bg-success" : "border-info bg-info")
        : "border-transparent bg-card shadow-xs text-transparent dark:border-white/20",
    )}
  >
    <svg viewBox="0 0 24 24" fill="none" className="size-3">
      <path
        d="M5 12.5l4.2 4.2L19 7"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={done ? 0 : 1}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
      />
    </svg>
  </span>
);

const StepRow = ({
  step,
  done,
  complete,
  onToggle,
}: {
  step: ProgressTrackerItem;
  done: boolean;
  complete: boolean;
  onToggle: () => void;
}) => (
  <li data-slot="progress-tracker-step" className="m-0 p-0">
    <button
      type="button"
      aria-pressed={done}
      onClick={onToggle}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2 py-2.5 text-left transition-colors hover:bg-accent/55",
        PROGRESS_TRACKER_FOCUS_RING,
      )}
    >
      <StepCheck done={done} complete={complete} />
      <StepText step={step} done={done} />
      {step.hint && (
        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{step.hint}</span>
      )}
    </button>
  </li>
);

const StepText = ({ step, done }: { step: ProgressTrackerItem; done: boolean }) => (
  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
    <span
      className={cn(
        "relative w-fit text-[13px] font-medium leading-snug transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
        done ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {step.label}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 left-0 h-px w-full origin-left bg-muted-foreground/70 transition-transform duration-(--ui-duration-normal) motion-reduce:transition-none",
          done ? "scale-x-100" : "scale-x-0",
        )}
      />
    </span>
    {step.description && (
      <span className="text-xs leading-relaxed text-muted-foreground">{step.description}</span>
    )}
  </span>
);
type TrackerOptions = Pick<
  ProgressTrackerBaseProps,
  | "completed"
  | "defaultCompleted"
  | "onCompletedChange"
  | "autoPlay"
  | "intervalMs"
  | "onToggle"
  | "onComplete"
>;

const useCompletionNotice = (complete: boolean, onComplete?: () => void) => {
  const notified = useRef(false);
  useEffect(() => {
    if (!complete) {
      notified.current = false;
      return;
    }
    if (notified.current) return;
    notified.current = true;
    onComplete?.();
  }, [complete, onComplete]);
};

const useProgressTracker = (items: ProgressTrackerData, options: TrackerOptions) => {
  const { completed: controlled, autoPlay = false, intervalMs = 900 } = options;
  const [inner, setInner] = useState<readonly string[] | null>(options.defaultCompleted ?? null);
  const derived = useMemo(() => items.filter((item) => item.done).map((item) => item.id), [items]);
  const completed = controlled ?? inner ?? derived;
  const doneSet = useMemo(() => new Set(completed), [completed]);
  const complete = items.length > 0 && items.every((item) => doneSet.has(item.id));
  const currentId = items.find((item) => !doneSet.has(item.id))?.id;

  const commit = (next: string[]) => {
    if (controlled === undefined) setInner(next);
    options.onCompletedChange?.(next);
  };
  const latest = useRef({ completed, commit });
  useEffect(() => {
    latest.current = { completed, commit };
  });

  useCompletionNotice(complete, options.onComplete);

  useEffect(() => {
    if (!autoPlay || currentId === undefined) return;
    const timer = setTimeout(
      () => {
        latest.current.commit([...latest.current.completed, currentId]);
      },
      Math.max(200, intervalMs),
    );
    return () => clearTimeout(timer);
  }, [autoPlay, currentId, intervalMs]);

  const toggle = (id: string) => {
    const done = !doneSet.has(id);
    commit(done ? [...completed, id] : completed.filter((item) => item !== id));
    options.onToggle?.(id, done);
  };

  return {
    doneSet,
    doneCount: items.filter((item) => doneSet.has(item.id)).length,
    complete,
    toggle,
  };
};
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
