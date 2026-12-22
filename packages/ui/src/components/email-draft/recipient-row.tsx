"use client";

/**
 * 收件人行：点击循环切换候选收件人，文本滑换动画；右侧为附件 chip，移除后可撤回。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Paperclip, RotateCcw, X } from "lucide-react";
import type {
  EmailDraftAttachment,
  EmailDraftLabels,
  EmailDraftRecipient,
} from "./email-draft.types.js";
import { EMAIL_DRAFT_FOCUS_RING } from "./email-draft.variants.js";

const AttachmentChip = ({
  file,
  onRemove,
  labels,
}: {
  file: EmailDraftAttachment;
  onRemove?: (attachmentId: string) => void;
  labels: EmailDraftLabels;
}) => (
  <span
    data-slot="email-draft-attachment"
    className="group inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-[11px] font-medium text-muted-foreground"
  >
    <Paperclip aria-hidden="true" className="size-3" />
    <span className="max-w-36 truncate">{file.name}</span>
    {file.size && <span className="font-mono tabular-nums">{file.size}</span>}
    {onRemove && (
      <button
        type="button"
        aria-label={labels.removeAttachment(file.name)}
        onClick={() => onRemove(file.id)}
        className={cn(
          "inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground/70 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <X aria-hidden="true" className="size-2.5" />
      </button>
    )}
  </span>
);

const RecipientButton = ({
  recipient,
  recipientCount,
  onCycle,
}: {
  recipient: EmailDraftRecipient;
  recipientCount: number;
  onCycle: () => void;
}) => (
  <button
    type="button"
    onClick={onCycle}
    disabled={recipientCount < 2}
    className={cn(
      "inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1 py-0.5 text-left transition-colors enabled:hover:bg-accent",
      "disabled:cursor-default",
      EMAIL_DRAFT_FOCUS_RING,
    )}
  >
    <span key={recipient.email} className="ed-slide-in inline-flex min-w-0 items-baseline gap-1.5">
      <span className="truncate text-xs font-semibold text-foreground">{recipient.name}</span>
      <span className="truncate text-xs text-muted-foreground">{recipient.email}</span>
    </span>
    {recipientCount > 1 && (
      <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
    )}
  </button>
);

const RemovedLine = ({
  name,
  onUndo,
  labels,
}: {
  name: string;
  onUndo?: () => void;
  labels: EmailDraftLabels;
}) => (
  <div className="flex items-center gap-2 px-4 pb-2 text-[11px] text-muted-foreground">
    <span className="w-9 shrink-0" aria-hidden="true" />
    <span>
      {labels.attachmentRemoved} <span className="font-medium text-foreground">{name}</span>
    </span>
    {onUndo && (
      <button
        type="button"
        onClick={onUndo}
        className={cn(
          "inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <RotateCcw aria-hidden="true" className="size-2.5" />
        {labels.undo}
      </button>
    )}
  </div>
);

export interface RecipientRowProps {
  recipient?: EmailDraftRecipient;
  recipientCount: number;
  attachments: EmailDraftAttachment[];
  removedAttachments: string[];
  onCycle: () => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  onRestoreAttachment?: (attachmentId: string) => void;
  labels: EmailDraftLabels;
}

/** 收件人行：点击循环切换候选收件人，文本滑换动画；右侧为附件 chip */
export const RecipientRow = ({
  recipient,
  recipientCount,
  attachments,
  removedAttachments,
  onCycle,
  onRemoveAttachment,
  onRestoreAttachment,
  labels,
}: RecipientRowProps) => {
  const visible = attachments.filter((file) => !removedAttachments.includes(file.id));
  const removed = attachments.filter((file) => removedAttachments.includes(file.id));
  const lastRemoved = removed[removed.length - 1];
  return (
    <div
      data-slot="email-draft-recipients"
      className="border-b border-solid border-border/60 dark:border-white/8"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <span className="w-9 shrink-0 text-xs text-muted-foreground">{labels.recipient}</span>
        {recipient && (
          <RecipientButton
            recipient={recipient}
            recipientCount={recipientCount}
            onCycle={onCycle}
          />
        )}
        <span className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {visible.map((file) => (
            <AttachmentChip
              key={file.id}
              file={file}
              onRemove={onRemoveAttachment}
              labels={labels}
            />
          ))}
        </span>
      </div>
      {lastRemoved && (
        <RemovedLine
          name={lastRemoved.name}
          onUndo={onRestoreAttachment && (() => onRestoreAttachment(lastRemoved.id))}
          labels={labels}
        />
      )}
    </div>
  );
};
