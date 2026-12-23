"use client";

import { CheckCircle2, RotateCcw, Send, Sparkles } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useId, useRef } from "react";
import type { MailInboxItem, MailInboxScreenLabels } from "./mail-inbox-screen.types.js";
import {
  mailInboxComposerCardClass,
  mailInboxDraftBoxClass,
  mailInboxOutlineButtonClass,
  mailInboxPrimaryButtonClass,
} from "./mail-inbox-screen.variants.js";

export interface MailDraftComposerProps {
  mail: MailInboxItem;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  focusTrigger?: number;
  onDraftChange: (value: string) => void;
  onResetDraft: () => void;
  onSendReply: () => void;
}

const MailDraftHeaderBar = ({
  textareaId,
  mail,
  labels,
  onResetDraft,
}: {
  textareaId: string;
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
  onResetDraft: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 px-3 py-2">
    <div className="flex items-center gap-1.5">
      <label htmlFor={textareaId} className="text-xs font-semibold text-foreground">
        {labels.draftHeading}
      </label>
      {mail.draftReply && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-tight text-success">
          <Sparkles className="size-2.5" aria-hidden="true" />
          <span>{labels.draftReadyBadge}</span>
        </span>
      )}
      {mail.draftConfidence && (
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {mail.draftConfidence}
        </span>
      )}
    </div>
    {mail.draftReply && (
      <button type="button" onClick={onResetDraft} className={mailInboxOutlineButtonClass}>
        <RotateCcw className="size-3" aria-hidden="true" />
        <span>{labels.resetDraftAction}</span>
      </button>
    )}
  </div>
);

const MailDraftFooterBar = ({
  mail,
  sentBanner,
  canSend,
  labels,
}: {
  mail: MailInboxItem;
  sentBanner: boolean;
  canSend: boolean;
  labels: MailInboxScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 px-3 py-2">
    {sentBanner ? (
      <output className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.sentNotice}</span>
      </output>
    ) : (
      <span className="truncate text-[11px] text-muted-foreground">
        {labels.toLabel}：{mail.senderName} ({mail.senderEmail})
      </span>
    )}
    <button type="submit" disabled={!canSend} className={mailInboxPrimaryButtonClass}>
      <Send className="size-3" aria-hidden="true" />
      <span>{labels.sendReplyAction}</span>
    </button>
  </div>
);

export const MailDraftComposer = ({
  mail,
  draftText,
  sentBanner,
  labels,
  focusTrigger,
  onDraftChange,
  onResetDraft,
  onSendReply,
}: MailDraftComposerProps) => {
  const textareaId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const canSend = draftText.trim().length > 0;
  useEffect(() => {
    if (focusTrigger && focusTrigger > 0) {
      textareaRef.current?.focus();
    }
  }, [focusTrigger]);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) onSendReply();
  };
  return (
    <div className="shrink-0 border-t border-border/60 bg-card px-5 py-3.5">
      <form
        onSubmit={handleSubmit}
        data-slot="mail-reply-composer"
        className={mailInboxComposerCardClass}
      >
        <MailDraftHeaderBar
          textareaId={textareaId}
          mail={mail}
          labels={labels}
          onResetDraft={onResetDraft}
        />
        <textarea
          ref={textareaRef}
          id={textareaId}
          value={draftText}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={labels.draftPlaceholder}
          aria-label={labels.draftAriaLabel}
          className={mailInboxDraftBoxClass}
        />
        <MailDraftFooterBar mail={mail} sentBanner={sentBanner} canSend={canSend} labels={labels} />
      </form>
    </div>
  );
};
