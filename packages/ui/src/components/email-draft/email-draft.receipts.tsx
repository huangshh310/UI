"use client";

/**
 * EmailDraft 的终态提示条：发送成功确认行与丢弃折叠条，撤回按钮只在提供回调时渲染。
 */
import { cn } from "@matt-ui/utils";
import { Check, Undo2 } from "lucide-react";
import type { EmailDraftLabels } from "./email-draft.types.js";

const UndoButton = ({
  label,
  onUndo,
  className,
}: {
  label: string;
  onUndo: () => void;
  className: string;
}) => (
  <button
    type="button"
    onClick={onUndo}
    className={cn(
      "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[11px] font-medium transition-colors",
      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      className,
    )}
  >
    <Undo2 aria-hidden="true" className="size-3" />
    {label}
  </button>
);

/** 发送后的确认行 */
export const SentReceipt = ({
  recipientName,
  onUndo,
  labels,
}: {
  recipientName?: string;
  onUndo?: () => void;
  labels: EmailDraftLabels;
}) => (
  <div className="rounded-2xl border border-solid border-border/75 bg-card p-2 shadow-sm dark:border-white/10">
    <output
      data-slot="email-draft-sent"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-success/25 bg-success/8 px-3.5 py-2.5"
    >
      <span className="inline-flex items-center gap-2 text-xs font-medium text-success">
        <span
          aria-hidden="true"
          className="inline-flex size-5 items-center justify-center rounded-full bg-success/16"
        >
          <Check className="size-3" />
        </span>
        {labels.sent(recipientName)}
      </span>
      {onUndo && (
        <UndoButton
          label={labels.undo}
          onUndo={onUndo}
          className="text-success hover:bg-success/12"
        />
      )}
    </output>
  </div>
);

/** 丢弃后的折叠条 */
export const DiscardedBar = ({
  onUndo,
  labels,
}: {
  onUndo?: () => void;
  labels: EmailDraftLabels;
}) => (
  <div
    data-slot="email-draft-discarded"
    className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/80 bg-muted/40 px-3.5 py-2 dark:border-white/12 dark:bg-white/[0.02]"
  >
    <p className="m-0 text-xs text-muted-foreground">{labels.discarded}</p>
    {onUndo && (
      <UndoButton
        label={labels.undo}
        onUndo={onUndo}
        className="text-muted-foreground hover:bg-accent hover:text-foreground"
      />
    )}
  </div>
);
