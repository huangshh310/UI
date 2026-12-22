"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, Pause, Pencil, Play, Trash2, X, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { PromptQueueItem, PromptQueueLabels, PromptQueueSize } from "./prompt-queue.types.js";
import {
  PROMPT_QUEUE_ACTION_BTN,
  PROMPT_QUEUE_FOCUS_RING,
  PROMPT_QUEUE_HEADER_SIZE,
  PROMPT_QUEUE_ROW_SIZE,
} from "./prompt-queue.variants.js";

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

export interface QueueHeaderProps {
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

export const QueueHeader = (p: QueueHeaderProps) => (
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

export interface QueueRowProps {
  item: PromptQueueItem;
  index: number;
  size: PromptQueueSize;
  reduced: boolean | null;
  labels: PromptQueueLabels;
  onSendNow?: (item: PromptQueueItem) => void;
  onEdit?: (item: PromptQueueItem) => void;
  onRemove?: (id: string) => void;
}

export const QueueRow = (p: QueueRowProps) => {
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
