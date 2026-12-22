"use client";

import { Archive, ExternalLink, Mail, MailOpen, ShieldAlert, Sparkles } from "lucide-react";
import { useId } from "react";
import { isSafeMailHref, resolveMailInitials } from "./mail-inbox-screen.a-model.js";
import { MailDraftComposer } from "./mail-inbox-screen.c-composer.js";
import type {
  MailInboxItem,
  MailInboxScreenLabels,
  MailReferenceLink,
} from "./mail-inbox-screen.types.js";
import {
  mailInboxGroupBadgeVariants,
  mailInboxOutlineButtonClass,
} from "./mail-inbox-screen.variants.js";

export interface MailInboxReaderPaneProps {
  mail: MailInboxItem | null;
  unread: boolean;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  onDraftChange: (value: string) => void;
  onResetDraft: () => void;
  onSendReply: () => void;
  onArchiveMail: (mail: MailInboxItem) => void;
  onToggleRead: (mail: MailInboxItem) => void;
}

const MailReferenceLinksSection = ({
  links,
  labels,
}: {
  links: readonly MailReferenceLink[];
  labels: MailInboxScreenLabels;
}) => {
  if (links.length === 0) return null;
  return (
    <section className="flex flex-col gap-1.5 border-t border-border pt-3">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{labels.linksHeading}</h3>
      <div className="flex flex-wrap gap-2">
        {links.map((link) =>
          isSafeMailHref(link.href) ? (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={mailInboxOutlineButtonClass}
            >
              <span>{link.label}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          ) : (
            <span
              key={link.id}
              className="inline-flex items-center gap-1 rounded-lg bg-warning/14 px-2.5 py-1 text-xs font-medium text-warning"
            >
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              <span>{labels.blockedLinkNotice}</span>
            </span>
          ),
        )}
      </div>
    </section>
  );
};

const MailReaderActions = ({
  mail,
  unread,
  labels,
  onToggleRead,
  onArchiveMail,
}: {
  mail: MailInboxItem;
  unread: boolean;
  labels: MailInboxScreenLabels;
  onToggleRead: (mail: MailInboxItem) => void;
  onArchiveMail: (mail: MailInboxItem) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <button
      type="button"
      onClick={() => onToggleRead(mail)}
      className={mailInboxOutlineButtonClass}
    >
      {unread ? (
        <MailOpen className="size-3.5" aria-hidden="true" />
      ) : (
        <Mail className="size-3.5" aria-hidden="true" />
      )}
      <span>{unread ? labels.markReadAction : labels.markUnreadAction}</span>
    </button>
    <button
      type="button"
      onClick={() => onArchiveMail(mail)}
      className={mailInboxOutlineButtonClass}
    >
      <Archive className="size-3.5" aria-hidden="true" />
      <span>{labels.archiveAction}</span>
    </button>
  </div>
);

const MailReaderSenderRow = ({
  mail,
  labels,
}: {
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-foreground">
      {resolveMailInitials(mail)}
    </span>
    <span className="font-medium text-foreground">
      {labels.fromLabel}：{mail.senderName}
    </span>
    <span className="font-mono">{mail.senderEmail}</span>
    {mail.recipients && mail.recipients.length > 0 && (
      <span>
        · {labels.toLabel}：{mail.recipients.join("、")}
      </span>
    )}
  </div>
);

const MailReaderHeader = ({
  headingId,
  mail,
  unread,
  labels,
  onToggleRead,
  onArchiveMail,
}: {
  headingId: string;
  mail: MailInboxItem;
  unread: boolean;
  labels: MailInboxScreenLabels;
  onToggleRead: (mail: MailInboxItem) => void;
  onArchiveMail: (mail: MailInboxItem) => void;
}) => (
  <header className="flex flex-col gap-3 border-b border-border pb-3.5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={mailInboxGroupBadgeVariants({ group: mail.group })}>
            {labels.groupLabels[mail.group]}
          </span>
          {unread && (
            <span className="rounded-full bg-info/12 px-2 py-0.5 text-[11px] font-medium text-info">
              {labels.unreadBadge}
            </span>
          )}
          <span className="font-mono text-xs text-muted-foreground">{mail.receivedAt}</span>
        </div>
        <h2 id={headingId} className="m-0 text-base font-semibold text-foreground">
          {mail.subject}
        </h2>
      </div>
      <MailReaderActions
        mail={mail}
        unread={unread}
        labels={labels}
        onToggleRead={onToggleRead}
        onArchiveMail={onArchiveMail}
      />
    </div>
    <MailReaderSenderRow mail={mail} labels={labels} />
  </header>
);

const MailBodyContent = ({
  mail,
  labels,
}: {
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => {
  const paragraphs = mail.body.split("\n").filter((line) => line.trim().length > 0);
  return (
    <>
      {mail.triageReason && (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-2 text-xs text-foreground">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <span className="font-semibold">{labels.triageReasonLabel}：</span>
            <span>{mail.triageReason}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
        {paragraphs.map((paragraph, idx) => (
          <p key={`${mail.id}-p-${idx}`} className="m-0">
            {paragraph}
          </p>
        ))}
      </div>
      <MailReferenceLinksSection links={mail.links ?? []} labels={labels} />
    </>
  );
};

export const MailInboxReaderPane = (p: MailInboxReaderPaneProps) => {
  const headingId = useId();
  if (!p.mail) {
    return (
      <section className="flex min-h-72 flex-1 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
        {p.labels.emptySelectionHint}
      </section>
    );
  }
  return (
    <article
      data-slot="mail-reader-pane"
      aria-labelledby={headingId}
      className="flex min-w-0 flex-1 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5"
    >
      <MailReaderHeader
        headingId={headingId}
        mail={p.mail}
        unread={p.unread}
        labels={p.labels}
        onToggleRead={p.onToggleRead}
        onArchiveMail={p.onArchiveMail}
      />
      <MailBodyContent mail={p.mail} labels={p.labels} />
      <MailDraftComposer
        mail={p.mail}
        draftText={p.draftText}
        sentBanner={p.sentBanner}
        labels={p.labels}
        onDraftChange={p.onDraftChange}
        onResetDraft={p.onResetDraft}
        onSendReply={p.onSendReply}
      />
    </article>
  );
};
