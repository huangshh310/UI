"use client";

import { cn } from "@matt-ui/utils";
import { Archive, ExternalLink, Mail, MailOpen, ShieldAlert, Sparkles } from "lucide-react";
import { useId } from "react";
import {
  isSafeMailHref,
  resolveMailAvatarTone,
  resolveMailInitials,
} from "./mail-inbox-screen.a-model.js";
import { MailDraftComposer } from "./mail-inbox-screen.c-composer.js";
import type {
  MailInboxItem,
  MailInboxScreenLabels,
  MailReferenceLink,
} from "./mail-inbox-screen.types.js";
import {
  mailInboxAvatarVariants,
  mailInboxGroupBadgeVariants,
  mailInboxOutlineButtonClass,
  mailInboxScrollClass,
} from "./mail-inbox-screen.variants.js";

export interface MailInboxReaderPaneProps {
  mail: MailInboxItem | null;
  unread: boolean;
  draftText: string;
  sentBanner: boolean;
  labels: MailInboxScreenLabels;
  focusTrigger?: number;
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
    <section className="mt-5 flex flex-col gap-2 border-t border-border/50 pt-4">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">{labels.linksHeading}</h3>
      <div className="flex flex-wrap gap-1.5">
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
              className="inline-flex items-center gap-1 rounded-[5px] bg-warning/14 px-2 py-1 text-xs font-medium text-warning"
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
  <div className="flex flex-wrap items-center gap-1.5">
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

const MailReaderToolbar = ({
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
  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-5 py-2">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={mailInboxGroupBadgeVariants({ group: mail.group })}>
        {labels.groupLabels[mail.group]}
      </span>
      {unread && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-info">
          <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
          <span>{labels.unreadBadge}</span>
        </span>
      )}
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {mail.receivedAt}
      </span>
    </div>
    <MailReaderActions
      mail={mail}
      unread={unread}
      labels={labels}
      onToggleRead={onToggleRead}
      onArchiveMail={onArchiveMail}
    />
  </div>
);

const MailReaderSenderHeader = ({
  headingId,
  mail,
  labels,
}: {
  headingId: string;
  mail: MailInboxItem;
  labels: MailInboxScreenLabels;
}) => (
  <header className="flex flex-col gap-3 border-b border-border/50 pb-4">
    <h2
      id={headingId}
      className="m-0 text-base font-semibold leading-snug tracking-[-0.01em] text-foreground"
    >
      {mail.subject}
    </h2>
    <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
      <span
        aria-hidden="true"
        className={mailInboxAvatarVariants({ tone: resolveMailAvatarTone(mail), size: "md" })}
      >
        {resolveMailInitials(mail)}
      </span>
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="font-semibold text-foreground">
          {labels.fromLabel}：{mail.senderName}
        </span>
        <span className="font-mono text-[11px]">{mail.senderEmail}</span>
        {mail.recipients && mail.recipients.length > 0 && (
          <span className="text-[11px]">
            · {labels.toLabel}：{mail.recipients.join("、")}
          </span>
        )}
      </div>
    </div>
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
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-secondary/45 px-3 py-2 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
          <div>
            <span className="font-semibold">{labels.triageReasonLabel}：</span>
            <span>{mail.triageReason}</span>
          </div>
        </div>
      )}
      <div className="mt-4 flex max-w-[68ch] flex-col gap-3 text-[13.5px] leading-7 text-foreground">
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
      <section
        aria-label={p.labels.readerRegionLabel}
        className="flex min-h-60 flex-1 items-center justify-center border-t border-border/60 bg-card p-6 text-center text-xs text-muted-foreground @[820px]:border-t-0 @[820px]:border-l"
      >
        {p.labels.emptySelectionHint}
      </section>
    );
  }
  return (
    <article
      data-slot="mail-reader-pane"
      aria-labelledby={headingId}
      className="flex min-h-0 min-w-0 flex-1 flex-col border-t border-border/60 bg-card @[820px]:border-t-0 @[820px]:border-l"
    >
      <MailReaderToolbar
        mail={p.mail}
        unread={p.unread}
        labels={p.labels}
        onToggleRead={p.onToggleRead}
        onArchiveMail={p.onArchiveMail}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(mailInboxScrollClass, "px-5 py-5 @[640px]:px-6")}
      >
        <MailReaderSenderHeader headingId={headingId} mail={p.mail} labels={p.labels} />
        <MailBodyContent mail={p.mail} labels={p.labels} />
      </div>
      <MailDraftComposer
        mail={p.mail}
        draftText={p.draftText}
        sentBanner={p.sentBanner}
        labels={p.labels}
        focusTrigger={p.focusTrigger}
        onDraftChange={p.onDraftChange}
        onResetDraft={p.onResetDraft}
        onSendReply={p.onSendReply}
      />
    </article>
  );
};
