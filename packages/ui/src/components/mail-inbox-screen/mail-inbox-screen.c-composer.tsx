"use client";

import { CheckCircle2, RotateCcw, Send, Sparkles } from "lucide-react";
import type { FormEvent } from "react";
import { useId } from "react";
import type { MailInboxItem, MailInboxScreenLabels } from "./mail-inbox-screen.types.js";
import {
  mailInboxDraftBoxClass,
  mailInboxOutlineButtonClass,
  mailInboxPrimaryButtonClass,
} from "./mail-inbox-screen.variants.js";

export interface MailDraftComposerProps {
  mail: MailInboxItem;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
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
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <label htmlFor={textareaId} className="text-xs font-semibold text-foreground">
        {labels.draftHeading}
      </label>
      {mail.draftReply && (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
          <Sparkles className="size-3" aria-hidden="true" />
          <span>{labels.draftReadyBadge}</span>
        </span>
      )}
      {mail.draftConfidence && (
        <span className="font-mono text-[11px] text-muted-foreground">{mail.draftConfidence}</span>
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
  <div className="flex flex-wrap items-center justify-between gap-2">
    {sentBanner ? (
      <output className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        <span>{labels.sentNotice}</span>
      </output>
    ) : (
      <span className="text-[11px] text-muted-foreground">
        {labels.toLabel}：{mail.senderName} ({mail.senderEmail})
      </span>
    )}
    <button type="submit" disabled={!canSend} className={mailInboxPrimaryButtonClass}>
      <Send className="size-3.5" aria-hidden="true" />
      <span>{labels.sendReplyAction}</span>
    </button>
  </div>
);

export const MailDraftComposer = (p: MailDraftComposerProps) => {
  const textareaId = useId();
  const canSend = p.draftText.trim().length > 0;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSend) p.onSendReply();
  };
  return (
    <form
      onSubmit={handleSubmit}
      data-slot="mail-reply-composer"
      className="flex flex-col gap-2.5 rounded-2xl border border-border bg-muted/60 p-3.5"
    >
      <MailDraftHeaderBar
        textareaId={textareaId}
        mail={p.mail}
        labels={p.labels}
        onResetDraft={p.onResetDraft}
      />
      <textarea
        id={textareaId}
        value={p.draftText}
        onChange={(event) => p.onDraftChange(event.target.value)}
        placeholder={p.labels.draftPlaceholder}
        aria-label={p.labels.draftAriaLabel}
        className={mailInboxDraftBoxClass}
      />
      <MailDraftFooterBar
        mail={p.mail}
        sentBanner={p.sentBanner}
        canSend={canSend}
        labels={p.labels}
      />
    </form>
  );
};
