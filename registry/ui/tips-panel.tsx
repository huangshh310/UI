// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TipsPanel：大卡片中的三列短提示网格，格间靠留白分隔。
 * 数据由使用者提供（data，可经 adapter 从自有接口转换），支持加载 / 空 / 错误状态、
 * 受控与非受控完成态、动作回调与整体关闭。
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
import { RollingNumber } from "@/components/ui/rolling-number";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const tipsPanelVariants = cva(
  "w-full rounded-2xl border border-solid border-border bg-card p-5 font-sans text-foreground shadow-sm sm:p-6 dark:border-white/10",
);

export const tipsPanelActionVariants = cva(
  "mt-auto inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-lg px-3 text-xs font-medium transition-all duration-(--ui-duration-normal) motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      tone: {
        primary:
          "border border-solid border-primary bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "border border-solid border-border bg-card text-foreground shadow-sm hover:bg-accent",
      },
      done: {
        true: "cursor-default border border-solid border-success/30 bg-success/10 text-success hover:bg-success/10 dark:border-success/25 dark:bg-success/12",
        false: "",
      },
    },
    defaultVariants: { tone: "secondary", done: false },
  },
);

export const TIPS_PANEL_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 动作按钮色调：secondary 为白底灰边，primary 为黑底白字 */
export type TipsPanelActionTone = "primary" | "secondary";

/** 单条提示：组件数据模型的列表条目 */
export interface TipsPanelItem {
  /** 稳定标识 */
  id: string;
  /** 提示标题 */
  title: string;
  /** 一两句说明 */
  description: ReactNode;
  /** 动作按钮文案，缺省时取 labels.defaultAction */
  actionLabel?: string;
  /** 动作按钮色调，默认 secondary */
  actionTone?: TipsPanelActionTone;
  /** 非受控模式下初始是否已完成 */
  done?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TipsPanelLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 条目未提供 actionLabel 时的默认动作文案 */
  defaultAction: string;
  /** 条目完成态按钮与计数后缀文案 */
  done: string;
  /** 全部完成时的标题旁徽章文案 */
  allDone: string;
  /** 读屏播报的完成进度文案 */
  progress: (done: number, total: number) => string;
  /** 提示网格容器的无障碍名称 */
  list: string;
  /** 底部关闭按钮文案 */
  dismiss: string;
}

export interface TipsPanelBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认取 labels.title */
  title?: ReactNode;
  /** 标题下方说明 */
  description?: ReactNode;
  /** 受控的已完成提示 id 列表 */
  doneIds?: readonly string[];
  /** 非受控的初始已完成提示 id 列表 */
  defaultDoneIds?: readonly string[];
  /** 已完成提示 id 列表变化时触发 */
  onDoneIdsChange?: (doneIds: string[]) => void;
  /** 点击某条提示的动作时触发 */
  onAction?: (id: string, item: TipsPanelItem) => void;
  /** 点击「不再显示」时触发；提供后显示底部关闭区 */
  onClose?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<TipsPanelLabels>;
}

export type TipsPanelProps<TSource = TipsPanelItem[]> = TipsPanelBaseProps &
  DataSourceProps<TipsPanelItem[], TSource>;
const DEFAULT_TIPS_PANEL_LABELS: TipsPanelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "小提示",
  defaultAction: "试一下",
  done: "已完成",
  allDone: "全部完成",
  progress: (done, total) => `${done} / ${total} 已完成`,
  list: "提示列表",
  dismiss: "不再显示",
};

/** 合并默认与自定义文案 */
function mergeTipsLabels(custom?: Partial<TipsPanelLabels>): TipsPanelLabels {
  return custom ? { ...DEFAULT_TIPS_PANEL_LABELS, ...custom } : DEFAULT_TIPS_PANEL_LABELS;
}

/** 根据受控/非受控来源解析已完成 id 集合 */
function resolveDoneSet(
  items: readonly TipsPanelItem[],
  controlled: readonly string[] | undefined,
  defaultDoneIds: readonly string[] | undefined,
  innerDoneIds: readonly string[],
): Set<string> {
  if (controlled !== undefined) return new Set(controlled);
  if (defaultDoneIds !== undefined) return new Set(innerDoneIds);
  const next = new Set(innerDoneIds);
  for (const item of items) {
    if (item.done) next.add(item.id);
  }
  return next;
}
function nativeArticleProps<TSource>(props: TipsPanelProps<TSource>) {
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
    doneIds: _doneIds,
    defaultDoneIds: _defaultDoneIds,
    onDoneIdsChange: _onDoneIdsChange,
    onAction: _onAction,
    onClose: _onClose,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const TipCell = ({
  tip,
  done,
  labels,
  onAction,
}: {
  tip: TipsPanelItem;
  done: boolean;
  labels: TipsPanelLabels;
  onAction: () => void;
}) => (
  <div
    data-slot="tips-panel-item"
    data-done={done ? "true" : undefined}
    className="flex min-w-0 flex-col gap-2"
  >
    <p
      className={cn(
        "m-0 text-[13px] font-semibold leading-snug text-foreground transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
        done && "text-muted-foreground line-through",
      )}
    >
      {tip.title}
    </p>
    <p className="m-0 min-h-10 text-xs leading-relaxed text-muted-foreground">{tip.description}</p>
    <button
      type="button"
      disabled={done}
      onClick={onAction}
      className={tipsPanelActionVariants({ tone: tip.actionTone ?? "secondary", done })}
    >
      {done ? (
        <>
          <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
          {labels.done}
        </>
      ) : (
        (tip.actionLabel ?? labels.defaultAction)
      )}
    </button>
  </div>
);

interface TipsHeaderProps {
  titleId: string;
  title: ReactNode;
  description?: ReactNode;
  doneCount: number;
  total: number;
  showCount: boolean;
  labels: TipsPanelLabels;
}

const TipsHeader = ({
  titleId,
  title,
  description,
  doneCount,
  total,
  showCount,
  labels,
}: TipsHeaderProps) => {
  const allDone = showCount && total > 0 && doneCount >= total;
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 id={titleId} className="m-0 text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {allDone && (
            <span className="inline-flex items-center gap-1 rounded-full border border-solid border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success dark:border-success/25 dark:bg-success/12">
              <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
              {labels.allDone}
            </span>
          )}
        </div>
        {description && (
          <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {showCount && (
        <span
          data-slot="tips-panel-count"
          className="shrink-0 text-xs text-muted-foreground tabular-nums"
        >
          <RollingNumber value={doneCount} />
          <span aria-hidden="true">
            /{total} {labels.done}
          </span>
          <span className="sr-only">{labels.progress(doneCount, total)}</span>
        </span>
      )}
    </header>
  );
};

const TipsFooter = ({ label, onClose }: { label: string; onClose: () => void }) => (
  <footer className="mt-5 flex items-center justify-end border-t border-solid border-border/60 pt-3 dark:border-white/8">
    <button
      type="button"
      onClick={onClose}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        TIPS_PANEL_FOCUS_RING,
      )}
    >
      <X aria-hidden="true" className="size-3" />
      {label}
    </button>
  </footer>
);

const TipsGrid = ({
  tips,
  doneSet,
  labels,
  onAction,
}: {
  tips: readonly TipsPanelItem[];
  doneSet: ReadonlySet<string>;
  labels: TipsPanelLabels;
  onAction: (item: TipsPanelItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 提示网格需要 group 语义承载名称；fieldset 会引入错误的表单联想
    role="group"
    aria-label={labels.list}
    className="@container mt-5"
  >
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 @sm:grid-cols-2 @lg:grid-cols-3">
      {tips.map((tip) => (
        <TipCell
          key={tip.id}
          tip={tip}
          done={doneSet.has(tip.id)}
          labels={labels}
          onAction={() => onAction(tip)}
        />
      ))}
    </div>
  </div>
);

function useTipsDone(
  items: readonly TipsPanelItem[],
  {
    doneIds,
    defaultDoneIds,
    onDoneIdsChange,
    onAction,
  }: Pick<TipsPanelProps, "doneIds" | "defaultDoneIds" | "onDoneIdsChange" | "onAction">,
) {
  const [innerDoneIds, setInnerDoneIds] = useState<string[]>(() =>
    defaultDoneIds ? [...defaultDoneIds] : [],
  );
  const doneSet = useMemo(
    () => resolveDoneSet(items, doneIds, defaultDoneIds, innerDoneIds),
    [items, doneIds, defaultDoneIds, innerDoneIds],
  );
  const doneCount = useMemo(
    () => items.filter((tip) => doneSet.has(tip.id)).length,
    [items, doneSet],
  );
  const act = (item: TipsPanelItem) => {
    if (doneSet.has(item.id)) return;
    const next = [...doneSet, item.id];
    if (doneIds === undefined) setInnerDoneIds(next);
    onDoneIdsChange?.(next);
    onAction?.(item.id, item);
  };
  return { doneSet, doneCount, act };
}

export function TipsPanel<TSource = TipsPanelItem[]>(props: TipsPanelProps<TSource>) {
  const titleId = useId();
  const adapted = useAdaptedData(props);
  const items = useMemo(() => adapted ?? [], [adapted]);
  const status = resolveDataStatus(props.status, items.length === 0);
  const labels = useMemo(() => mergeTipsLabels(props.labels), [props.labels]);
  const { doneSet, doneCount, act } = useTipsDone(items, props);

  return (
    <article
      data-slot="tips-panel"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(tipsPanelVariants(), props.className)}
      {...nativeArticleProps(props)}
    >
      <TipsHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        description={props.description}
        doneCount={doneCount}
        total={items.length}
        showCount={status === "success"}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="mt-5"
      >
        <TipsGrid tips={items} doneSet={doneSet} labels={labels} onAction={act} />
      </DataState>
      {props.onClose && <TipsFooter label={labels.dismiss} onClose={props.onClose} />}
    </article>
  );
}
