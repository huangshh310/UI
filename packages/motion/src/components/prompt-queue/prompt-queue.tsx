"use client";

/**
 * PromptQueue：轻盈待发送消息停靠队列。
 * 队列消息随平滑动效入栈与退栈，支持整板折叠、暂停续发、立即插队发送、取回编辑与单条移除。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Pause, Play, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { QueueRow } from "./prompt-queue-parts.js";
import type { PromptQueueProps, PromptQueueSize, QueuedPromptItem } from "./prompt-queue.types.js";
import {
  PROMPT_QUEUE_COLLAPSE_TRANSITION,
  PROMPT_QUEUE_FOCUS_RING,
  PROMPT_QUEUE_HEADER_SIZE,
  PROMPT_QUEUE_SHELL_VARIANT,
} from "./prompt-queue.variants.js";

const QueueHeaderActions = ({
  count,
  paused,
  onTogglePause,
  onClearAll,
}: {
  count: number;
  paused: boolean;
  onTogglePause?: () => void;
  onClearAll?: () => void;
}) => (
  <div className="flex items-center gap-0.5">
    {onTogglePause && (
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
        <span>{paused ? "恢复" : "暂停"}</span>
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
        <span>清空</span>
      </button>
    )}
  </div>
);

interface QueueHeaderProps {
  count: number;
  expanded: boolean;
  size: PromptQueueSize;
  paused: boolean;
  statusLabel: string;
  onToggle: () => void;
  onTogglePause?: () => void;
  onClearAll?: () => void;
}

const QueueHeader = (p: QueueHeaderProps) => (
  <div
    className={cn(
      "flex items-center justify-between gap-2 bg-muted/25 dark:bg-white/[0.02]",
      PROMPT_QUEUE_HEADER_SIZE[p.size],
    )}
  >
    <button
      type="button"
      aria-expanded={p.expanded}
      onClick={p.onToggle}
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
      <span className="tabular-nums">{p.count} 条待发送</span>
      <span className="hidden text-[11px] font-normal text-muted-foreground @sm:inline">
        {p.paused ? "已暂停自动发送" : p.statusLabel}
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
      onTogglePause={p.onTogglePause}
      onClearAll={p.onClearAll}
    />
  </div>
);

interface QueueBodyProps {
  expanded: boolean;
  items: QueuedPromptItem[];
  size: PromptQueueSize;
  reduced: boolean | null;
  onSendNow?: (item: QueuedPromptItem) => void;
  onEdit?: (item: QueuedPromptItem) => void;
  onRemove?: (id: string) => void;
}

const QueueBody = (p: QueueBodyProps) => (
  <AnimatePresence initial={false}>
    {p.expanded && (
      <motion.div
        key="prompt-queue-body"
        initial={p.reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={p.reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={p.reduced ? { duration: 0 } : PROMPT_QUEUE_COLLAPSE_TRANSITION}
        className="overflow-hidden"
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border/70 border-t border-solid border-border/70 p-0 dark:divide-white/10 dark:border-white/10">
          <AnimatePresence initial={false}>
            {p.items.map((item, idx) => (
              <QueueRow
                key={item.id}
                item={item}
                index={idx}
                size={p.size}
                reduced={p.reduced}
                onSendNow={p.onSendNow}
                onEdit={p.onEdit}
                onRemove={p.onRemove}
              />
            ))}
          </AnimatePresence>
        </ul>
      </motion.div>
    )}
  </AnimatePresence>
);

const resolveQueueMotion = (reduced: boolean | null) => ({
  initial: reduced ? false : ({ opacity: 0, y: 4 } as const),
  exit: { opacity: 0, y: -4, transition: { duration: reduced ? 0 : 0.16 } },
  transition: { duration: reduced ? 0 : 0.18, ease: "easeOut" as const },
});

export const PromptQueue = (props: PromptQueueProps) => {
  const variant = props.variant ?? "default";
  const size = props.size ?? "md";
  const paused = props.paused ?? false;
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(props.defaultExpanded ?? true);
  const motionProps = resolveQueueMotion(reduced);

  return (
    <AnimatePresence initial={false}>
      {props.items.length > 0 && (
        <motion.div
          key="prompt-queue-shell"
          initial={motionProps.initial}
          animate={{ opacity: 1, y: 0 }}
          exit={motionProps.exit}
          transition={motionProps.transition}
          data-slot="prompt-queue"
          data-variant={variant}
          data-paused={paused ? "true" : "false"}
          className={cn(
            "@container flex w-full flex-col overflow-hidden rounded-2xl border border-solid font-sans text-foreground",
            PROMPT_QUEUE_SHELL_VARIANT[variant],
            props.className,
          )}
        >
          <QueueHeader
            count={props.items.length}
            expanded={expanded}
            size={size}
            paused={paused}
            statusLabel={props.statusLabel ?? "当前回复完成后自动发出"}
            onToggle={() => setExpanded((prev) => !prev)}
            onTogglePause={props.onTogglePause}
            onClearAll={props.onClearAll}
          />
          <QueueBody
            expanded={expanded}
            items={props.items}
            size={size}
            reduced={reduced}
            onSendNow={props.onSendNow}
            onEdit={props.onEdit}
            onRemove={props.onRemove}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
