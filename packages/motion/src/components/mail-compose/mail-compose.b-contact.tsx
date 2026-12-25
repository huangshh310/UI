"use client";

import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  getContactInitials,
  getContactKey,
  hashMailSeed,
  safeMailUrl,
} from "./mail-compose.a-model.js";
import type { MailComposeLabels, MailContact } from "./mail-compose.types.js";
import { MCMP_CLS, mcmpAvatarToneClass } from "./mail-compose.variants.js";

export function ContactAvatar({
  contact,
  size = "sm",
}: {
  contact: MailContact;
  size?: "xs" | "sm" | "lg";
}) {
  const safeAvatar = safeMailUrl(contact.avatar);
  const dim =
    size === "lg"
      ? "size-9 text-[13px]"
      : size === "xs"
        ? "size-3.5 text-[8px]"
        : "size-[18px] text-[9px]";
  const tone = mcmpAvatarToneClass(hashMailSeed(getContactKey(contact)));
  if (safeAvatar) {
    return (
      <img
        src={safeAvatar}
        alt=""
        aria-hidden="true"
        className={`${dim} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${dim} ${tone} inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none`}
    >
      {getContactInitials(contact)}
    </span>
  );
}

function useCopyEmail(email: string) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);
  const copy = () => {
    navigator.clipboard?.writeText(email).catch(() => {});
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

function PopoverFooterActions({
  copied,
  labels,
  onCopy,
  onClose,
}: {
  copied: boolean;
  labels: MailComposeLabels;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2">
      <button
        type="button"
        data-slot="mcmp-copy-email"
        onClick={onCopy}
        className="inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border border-border bg-card px-2 text-[11.5px] font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        {copied ? (
          <Check size={12} strokeWidth={2.2} aria-hidden="true" className="text-success" />
        ) : (
          <Copy size={12} strokeWidth={1.8} aria-hidden="true" />
        )}
        <span>{copied ? labels.copiedEmail : labels.copyEmail}</span>
      </button>
      <button
        type="button"
        aria-label={labels.pickerDone}
        onClick={onClose}
        className="inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={13} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ContactPopover({
  contact,
  labels,
  onClose,
}: {
  contact: MailContact;
  labels: MailComposeLabels;
  onClose: () => void;
}) {
  const { copied, copy } = useCopyEmail(contact.email);
  return (
    <dialog
      open
      data-slot="mcmp-contact-popover"
      aria-label={labels.contactDetails(contact.name)}
      className={MCMP_CLS.popover}
    >
      <div className="flex items-center gap-2.5">
        <ContactAvatar contact={contact} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {contact.name}
          </div>
          <div className="mt-0.5 truncate text-[11.5px] leading-4 text-muted-foreground">
            {contact.email}
          </div>
        </div>
      </div>
      <PopoverFooterActions copied={copied} labels={labels} onCopy={copy} onClose={onClose} />
    </dialog>
  );
}

export function RecipientChip(p: {
  contact: MailContact;
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onClose: () => void;
  onRemove: () => void;
}) {
  return (
    <span data-slot="mcmp-recipient-chip" className={MCMP_CLS.rcpShell}>
      <button
        type="button"
        data-slot="mcmp-recipient-btn"
        aria-expanded={p.open}
        onClick={p.onToggle}
        className={MCMP_CLS.rcpMainBtn}
      >
        <ContactAvatar contact={p.contact} size="sm" />
        <span className="max-w-[140px] truncate">{p.contact.name}</span>
      </button>
      <button
        type="button"
        data-slot="mcmp-recipient-remove"
        aria-label={p.labels.removeRecipient(p.contact.name)}
        onClick={p.onRemove}
        className={MCMP_CLS.rcpRemoveBtn}
      >
        <X size={11} strokeWidth={2.2} aria-hidden="true" />
      </button>
      {p.open ? <ContactPopover contact={p.contact} labels={p.labels} onClose={p.onClose} /> : null}
    </span>
  );
}

function OverflowItemRow({
  contact,
  removeAria,
  onRemove,
}: {
  contact: MailContact;
  removeAria: string;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-[6px] px-1.5 py-1 hover:bg-secondary/60">
      <div className="flex min-w-0 items-center gap-2">
        <ContactAvatar contact={contact} size="sm" />
        <div className="min-w-0">
          <div className="truncate text-[12px] font-medium text-foreground">{contact.name}</div>
          <div className="truncate text-[11px] text-muted-foreground">{contact.email}</div>
        </div>
      </div>
      <button
        type="button"
        data-slot="mcmp-overflow-remove"
        aria-label={removeAria}
        onClick={onRemove}
        className="inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 bg-transparent text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={11} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </div>
  );
}

export function OverflowRecipientsChip(p: {
  overflow: readonly MailContact[];
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onRemove: (contact: MailContact) => void;
}) {
  const aria = p.labels.overflowRecipientsAria(p.overflow.length);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        data-slot="mcmp-overflow-chip"
        aria-expanded={p.open}
        aria-label={aria}
        onClick={p.onToggle}
        className={MCMP_CLS.overflowChip}
      >
        <span className="flex items-center -space-x-1" aria-hidden="true">
          {p.overflow.slice(0, 3).map((c) => (
            <span key={getContactKey(c)} className="rounded-full ring-1 ring-card">
              <ContactAvatar contact={c} size="xs" />
            </span>
          ))}
        </span>
        <span className="tabular-nums">+{p.overflow.length}</span>
      </button>
      {p.open ? (
        <dialog
          open
          data-slot="mcmp-overflow-popover"
          aria-label={aria}
          className={MCMP_CLS.popover}
        >
          <div className="flex flex-col gap-1">
            {p.overflow.map((c) => (
              <OverflowItemRow
                key={getContactKey(c)}
                contact={c}
                removeAria={p.labels.removeRecipient(c.name)}
                onRemove={() => p.onRemove(c)}
              />
            ))}
          </div>
        </dialog>
      ) : null}
    </span>
  );
}
