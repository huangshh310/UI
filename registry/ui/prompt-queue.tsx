// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PromptQueue：轻盈待发送消息停靠队列。
 * 队列数据由使用者提供（data，可经 adapter 转换），支持折叠展开、暂停续发、立即插队发送、取回编辑、移除与状态视图。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ChevronDown, Pause, Pencil, Play, Trash2, X, Zap } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const PROMPT_QUEUE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const PROMPT_QUEUE_COLLAPSE_TRANSITION = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const PROMPT_QUEUE_ACTION_BTN = `inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.08] ${PROMPT_QUEUE_FOCUS_RING}`;

export const PROMPT_QUEUE_SHELL_VARIANT: Record<PromptQueueVariant, string> = {
  default:
    "border-border/85 bg-card shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-card/90",
  glass:
    "border-border/80 bg-popover/90 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
  elevated:
    "border-border/85 bg-card shadow-[0_14px_36px_-18px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/12",
};

export const PROMPT_QUEUE_ROW_SIZE: Record<PromptQueueSize, string> = {
  sm: "px-3.5 py-2",
  md: "px-4 py-2.5",
};

export const PROMPT_QUEUE_HEADER_SIZE: Record<PromptQueueSize, string> = {
  sm: "px-3.5 py-2",
  md: "px-4 py-2.5",
};
export type PromptQueueVariant = "default" | "glass" | "elevated";
export type PromptQueueSize = "sm" | "md";
export type PromptQueuePriority = "normal" | "high";
export type QueuedPromptPriority = PromptQueuePriority;

export interface PromptQueueItem {
  id: string;
  /** 待发送的指令文本 */
  content: string;
  /** 可选附加说明（如附带文件数或上下文标识） */
  meta?: string;
  /** 优先级标识：high 将以高对比标点突出提示 */
  priority?: PromptQueuePriority;
}

export type QueuedPromptItem = PromptQueueItem;

export interface PromptQueueLabels extends DataStateLabels {
  /** 页头计数文案 */
  count: (count: number) => string;
  /** 正常自动发送副标题 */
  statusReady: string;
  /** 已暂停自动发送副标题 */
  statusPaused: string;
  /** 暂停按钮文字 */
  pause: string;
  /** 恢复按钮文字 */
  resume: string;
  /** 清空按钮文字 */
  clearAll: string;
  /** 高优先级徽章文字 */
  priorityHigh: string;
  /** 立即发送按钮无障碍名称 */
  sendNow: (content: string) => string;
  /** 立即发送按钮提示文本 */
  sendNowTitle: string;
  /** 编辑按钮无障碍名称 */
  edit: (content: string) => string;
  /** 移除按钮无障碍名称 */
  remove: (content: string) => string;
}

export interface PromptQueueBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 兼容旧用法的队列列表；推荐使用 data + adapter */
  items?: PromptQueueItem[];
  /** 容器外观风格：default 次级停靠栏、glass 毛玻璃浮层、elevated 悬浮卡片 */
  variant?: PromptQueueVariant;
  /** 行高与间距密度 */
  size?: PromptQueueSize;
  /** 自定义页头辅助提示文案 */
  statusLabel?: ReactNode;
  /** 队列为空且未处于加载/错误态时隐藏整个容器 */
  hideWhenEmpty?: boolean;
  /** 受控展开状态 */
  expanded?: boolean;
  /** 非受控初始展开状态 */
  defaultExpanded?: boolean;
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 受控暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态 */
  defaultPaused?: boolean;
  /** 暂停状态变化回调（提供时渲染暂停/恢复按钮） */
  onPausedChange?: (paused: boolean) => void;
  /** 切换暂停/恢复的简化回调（提供时渲染暂停/恢复按钮） */
  onTogglePause?: () => void;
  /** 点击「立即发送」插队打断当前生成并发送该消息 */
  onSendNow?: (item: PromptQueueItem) => void;
  /** 点击「编辑」将消息取回输入器重新修改 */
  onEdit?: (item: PromptQueueItem) => void;
  /** 从队列移除某条待发消息 */
  onRemove?: (id: string) => void;
  /** 清空全部待发队列 */
  onClearAll?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<PromptQueueLabels>;
}

export type PromptQueueProps<TSource = PromptQueueItem[]> = PromptQueueBaseProps &
  DataSourceProps<PromptQueueItem[], TSource>;
const QueueHeaderActions = ({
  count,
  paused,
  labels,
  canTogglePause,
  onTogglePause,
  onClearAll,
}: {
  count: number;
  paused: boolean;
  labels: PromptQueueLabels;
  canTogglePause: boolean;
  onTogglePause: () => void;
  onClearAll?: () => void;
}) => (
  <div data-slot="prompt-queue-header-actions" className="flex items-center gap-0.5">
    {canTogglePause && (
      <button
        type="button"
        aria-pressed={paused}
        onClick={onTogglePause}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 font-sans text-[11px] text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.06]",
          PROMPT_QUEUE_FOCUS_RING,
        )}
      >
        {paused ? (
          <Play aria-hidden="true" className="size-3 text-foreground" />
        ) : (
          <Pause aria-hidden="true" className="size-3" />
        )}
        <span>{paused ? labels.resume : labels.pause}</span>
      </button>
    )}
    {onClearAll && count > 1 && (
      <button
        type="button"
        onClick={onClearAll}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 font-sans text-[11px] text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.06]",
          PROMPT_QUEUE_FOCUS_RING,
        )}
      >
        <Trash2 aria-hidden="true" className="size-3" />
        <span>{labels.clearAll}</span>
      </button>
    )}
  </div>
);

interface QueueHeaderProps {
  count: number;
  expanded: boolean;
  size: PromptQueueSize;
  paused: boolean;
  statusLabel: ReactNode;
  labels: PromptQueueLabels;
  canTogglePause: boolean;
  onToggleExpand: () => void;
  onTogglePause: () => void;
  onClearAll?: () => void;
}

const QueueHeader = (p: QueueHeaderProps) => (
  <div
    data-slot="prompt-queue-header"
    className={cn(
      "flex items-center justify-between gap-2 bg-muted/25 dark:bg-white/[0.02]",
      PROMPT_QUEUE_HEADER_SIZE[p.size],
    )}
  >
    <button
      type="button"
      aria-expanded={p.expanded}
      onClick={p.onToggleExpand}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-transparent bg-transparent px-1.5 py-0.5 font-sans text-xs font-medium text-foreground transition-colors hover:bg-muted/70 dark:hover:bg-white/[0.05]",
        PROMPT_QUEUE_FOCUS_RING,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-2 rounded-full",
          p.paused
            ? "bg-warning"
            : "bg-success shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-success)_22%,transparent)]",
        )}
      />
      <span className="tabular-nums">{p.labels.count(p.count)}</span>
      <span className="hidden text-[11px] font-normal text-muted-foreground @sm:inline">
        {p.paused ? p.labels.statusPaused : p.statusLabel}
      </span>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          p.expanded && "rotate-180",
        )}
      />
    </button>
    <QueueHeaderActions
      count={p.count}
      paused={p.paused}
      labels={p.labels}
      canTogglePause={p.canTogglePause}
      onTogglePause={p.onTogglePause}
      onClearAll={p.onClearAll}
    />
  </div>
);

const QueueRowActions = ({
  item,
  labels,
  onSendNow,
  onEdit,
  onRemove,
}: {
  item: PromptQueueItem;
  labels: PromptQueueLabels;
  onSendNow?: (item: PromptQueueItem) => void;
  onEdit?: (item: PromptQueueItem) => void;
  onRemove?: (id: string) => void;
}) => (
  <div
    data-slot="prompt-queue-item-actions"
    className="flex shrink-0 items-center gap-0.5 opacity-75 transition-opacity duration-(--ui-duration-fast) group-focus-within:opacity-100 group-hover:opacity-100"
  >
    {onSendNow && (
      <button
        type="button"
        aria-label={labels.sendNow(item.content)}
        title={labels.sendNowTitle}
        onClick={() => onSendNow(item)}
        className={cn(PROMPT_QUEUE_ACTION_BTN, "hover:text-foreground")}
      >
        <Zap aria-hidden="true" className="size-3.5" />
      </button>
    )}
    {onEdit && (
      <button
        type="button"
        aria-label={labels.edit(item.content)}
        onClick={() => onEdit(item)}
        className={PROMPT_QUEUE_ACTION_BTN}
      >
        <Pencil aria-hidden="true" className="size-3" />
      </button>
    )}
    {onRemove && (
      <button
        type="button"
        aria-label={labels.remove(item.content)}
        onClick={() => onRemove(item.id)}
        className={PROMPT_QUEUE_ACTION_BTN}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

interface QueueRowProps {
  item: PromptQueueItem;
  index: number;
  size: PromptQueueSize;
  reduced: boolean | null;
  labels: PromptQueueLabels;
  onSendNow?: (item: PromptQueueItem) => void;
  onEdit?: (item: PromptQueueItem) => void;
  onRemove?: (id: string) => void;
}

const QueueRow = (p: QueueRowProps) => {
  const isHigh = p.item.priority === "high";
  return (
    <motion.li
      layout={!p.reduced}
      initial={p.reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={p.reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
      transition={{ duration: p.reduced ? 0 : 0.16, ease: "easeOut" }}
      data-slot="prompt-queue-item"
      data-priority={isHigh ? "high" : "normal"}
      className={cn(
        "group flex items-center justify-between gap-2.5 transition-colors duration-(--ui-duration-fast)",
        isHigh
          ? "bg-secondary/65 hover:bg-secondary/90 dark:bg-white/[0.05] dark:hover:bg-white/[0.08]"
          : "hover:bg-muted/55 dark:hover:bg-white/[0.04]",
        PROMPT_QUEUE_ROW_SIZE[p.size],
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="w-5 shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
          #{p.index + 1}
        </span>
        {isHigh && (
          <span className="shrink-0 rounded-md border border-solid border-foreground/15 bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground dark:border-white/15 dark:bg-white/10">
            {p.labels.priorityHigh}
          </span>
        )}
        <span className="truncate font-sans text-xs text-foreground">{p.item.content}</span>
        {p.item.meta && (
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-background/70">
            {p.item.meta}
          </span>
        )}
      </div>
      <QueueRowActions
        item={p.item}
        labels={p.labels}
        onSendNow={p.onSendNow}
        onEdit={p.onEdit}
        onRemove={p.onRemove}
      />
    </motion.li>
  );
};
const DEFAULT_PROMPT_QUEUE_LABELS: PromptQueueLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "当前暂无待发送消息",
  count: (count) => `${count} 条待发送`,
  statusReady: "当前回复完成后自动发出",
  statusPaused: "已暂停自动发送",
  pause: "暂停",
  resume: "恢复",
  clearAll: "清空",
  priorityHigh: "优先",
  sendNow: (content) => `立即插队发送：${content}`,
  sendNowTitle: "中断当前生成并立即发送",
  edit: (content) => `编辑待发消息：${content}`,
  remove: (content) => `移除待发消息：${content}`,
};
function nativeDivProps<TSource>(props: PromptQueueProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    items: _items,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    size: _size,
    statusLabel: _statusLabel,
    hideWhenEmpty: _hideWhenEmpty,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    onTogglePause: _onTogglePause,
    onSendNow: _onSendNow,
    onEdit: _onEdit,
    onRemove: _onRemove,
    onClearAll: _onClearAll,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useToggleState(
  controlled: boolean | undefined,
  initial: boolean,
  onChange?: (next: boolean) => void,
) {
  const [inner, setInner] = useState(initial);
  const value = controlled ?? inner;
  const toggle = () => {
    const next = !value;
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, toggle] as const;
}

interface QueueBodyProps extends Pick<
  PromptQueueBaseProps,
  | "error"
  | "onRetry"
  | "loadingState"
  | "emptyState"
  | "errorState"
  | "onSendNow"
  | "onEdit"
  | "onRemove"
> {
  expanded: boolean;
  items: PromptQueueItem[];
  status: DataStatus;
  size: PromptQueueSize;
  reduced: boolean | null;
  labels: PromptQueueLabels;
}

const QueueBody = (p: QueueBodyProps) => (
  <AnimatePresence initial={false}>
    {p.expanded && (
      <motion.div
        key="prompt-queue-body"
        data-slot="prompt-queue-body"
        initial={p.reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={p.reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={p.reduced ? { duration: 0 } : PROMPT_QUEUE_COLLAPSE_TRANSITION}
        className="overflow-hidden border-t border-solid border-border/70 dark:border-white/10"
      >
        <DataState
          status={p.status}
          error={p.error}
          onRetry={p.onRetry}
          loadingState={p.loadingState}
          emptyState={p.emptyState}
          errorState={p.errorState}
          labels={p.labels}
          skeletonRows={2}
          className="px-3.5 py-3"
        >
          <ul
            data-slot="prompt-queue-list"
            className="m-0 flex list-none flex-col divide-y divide-border/70 p-0 dark:divide-white/10"
          >
            <AnimatePresence initial={false}>
              {p.items.map((item, idx) => (
                <QueueRow
                  key={item.id}
                  item={item}
                  index={idx}
                  size={p.size}
                  reduced={p.reduced}
                  labels={p.labels}
                  onSendNow={p.onSendNow}
                  onEdit={p.onEdit}
                  onRemove={p.onRemove}
                />
              ))}
            </AnimatePresence>
          </ul>
        </DataState>
      </motion.div>
    )}
  </AnimatePresence>
);

function useQueueModel<TSource>(props: PromptQueueProps<TSource>) {
  const adapted = useAdaptedData(props);
  const items = adapted ?? props.items ?? [];
  const status = resolveDataStatus(props.status, items.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_QUEUE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [expanded, toggleExpand] = useToggleState(
    props.expanded,
    props.defaultExpanded ?? true,
    props.onExpandedChange,
  );
  const [paused, togglePause] = useToggleState(
    props.paused,
    props.defaultPaused ?? false,
    (next) => {
      props.onPausedChange?.(next);
      props.onTogglePause?.();
    },
  );
  const reduced = useReducedMotion();
  return {
    items,
    status,
    labels,
    expanded,
    toggleExpand,
    paused,
    togglePause,
    reduced,
    variant: props.variant ?? "default",
    size: props.size ?? "md",
    canTogglePause: Boolean(props.onPausedChange || props.onTogglePause),
    readyCount: status === "success" ? items.length : 0,
    onClearAll: status === "success" ? props.onClearAll : undefined,
  };
}

export function PromptQueue<TSource = PromptQueueItem[]>(props: PromptQueueProps<TSource>) {
  const m = useQueueModel(props);
  if (props.hideWhenEmpty && m.status === "empty") return null;

  return (
    <div
      aria-busy={m.status === "loading" || undefined}
      data-slot="prompt-queue"
      data-variant={m.variant}
      data-size={m.size}
      data-status={m.status}
      data-paused={m.paused ? "true" : "false"}
      className={cn(
        "@container flex w-full flex-col overflow-hidden rounded-2xl border border-solid font-sans text-foreground",
        PROMPT_QUEUE_SHELL_VARIANT[m.variant],
        props.className,
      )}
      {...nativeDivProps(props)}
    >
      <QueueHeader
        count={m.readyCount}
        expanded={m.expanded}
        size={m.size}
        paused={m.paused}
        statusLabel={props.statusLabel ?? m.labels.statusReady}
        labels={m.labels}
        canTogglePause={m.canTogglePause}
        onToggleExpand={m.toggleExpand}
        onTogglePause={m.togglePause}
        onClearAll={m.onClearAll}
      />
      <QueueBody
        expanded={m.expanded}
        items={m.items}
        status={m.status}
        size={m.size}
        reduced={m.reduced}
        labels={m.labels}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        onSendNow={props.onSendNow}
        onEdit={props.onEdit}
        onRemove={props.onRemove}
      />
    </div>
  );
}
