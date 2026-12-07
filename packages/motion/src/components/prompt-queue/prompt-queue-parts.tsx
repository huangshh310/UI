"use client";

import { cn } from "@matt-ui/utils";
import { Pencil, X, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { PromptQueueSize, QueuedPromptItem } from "./prompt-queue.types.js";
import { PROMPT_QUEUE_ACTION_BTN, PROMPT_QUEUE_ROW_SIZE } from "./prompt-queue.variants.js";

const QueueRowActions = ({
  item,
  onSendNow,
  onEdit,
  onRemove,
}: {
  item: QueuedPromptItem;
  onSendNow?: (item: QueuedPromptItem) => void;
  onEdit?: (item: QueuedPromptItem) => void;
  onRemove?: (id: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-0.5 opacity-75 transition-opacity duration-(--ui-duration-fast) group-focus-within:opacity-100 group-hover:opacity-100">
    {onSendNow && (
      <button
        type="button"
        aria-label={`立即插队发送：${item.content}`}
        title="中断当前生成并立即发送"
        onClick={() => onSendNow(item)}
        className={cn(PROMPT_QUEUE_ACTION_BTN, "hover:text-foreground")}
      >
        <Zap aria-hidden="true" className="size-3.5" />
      </button>
    )}
    {onEdit && (
      <button
        type="button"
        aria-label={`编辑待发消息：${item.content}`}
        onClick={() => onEdit(item)}
        className={PROMPT_QUEUE_ACTION_BTN}
      >
        <Pencil aria-hidden="true" className="size-3" />
      </button>
    )}
    {onRemove && (
      <button
        type="button"
        aria-label={`移除待发消息：${item.content}`}
        onClick={() => onRemove(item.id)}
        className={PROMPT_QUEUE_ACTION_BTN}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

export interface QueueRowProps {
  item: QueuedPromptItem;
  index: number;
  size: PromptQueueSize;
  reduced: boolean | null;
  onSendNow?: (item: QueuedPromptItem) => void;
  onEdit?: (item: QueuedPromptItem) => void;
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
            优先
          </span>
        )}
        <span className="truncate font-sans text-xs text-foreground">{p.item.content}</span>
        {p.item.meta && (
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/[0.07]">
            {p.item.meta}
          </span>
        )}
      </div>
      <QueueRowActions
        item={p.item}
        onSendNow={p.onSendNow}
        onEdit={p.onEdit}
        onRemove={p.onRemove}
      />
    </motion.li>
  );
};
