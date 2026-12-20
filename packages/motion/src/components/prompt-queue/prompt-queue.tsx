"use client";

/**
 * PromptQueue：轻盈待发送消息停靠队列。
 * 队列数据由使用者提供（data，可经 adapter 转换），支持折叠展开、暂停续发、立即插队发送、取回编辑、移除与状态视图。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { QueueHeader, QueueRow } from "./prompt-queue-parts.js";
import { DEFAULT_PROMPT_QUEUE_LABELS } from "./prompt-queue.model.js";
import type {
  PromptQueueBaseProps,
  PromptQueueItem,
  PromptQueueLabels,
  PromptQueueProps,
  PromptQueueSize,
} from "./prompt-queue.types.js";
import {
  PROMPT_QUEUE_COLLAPSE_TRANSITION,
  PROMPT_QUEUE_SHELL_VARIANT,
} from "./prompt-queue.variants.js";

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
