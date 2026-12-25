"use client";

import { Check } from "lucide-react";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { getContactKey } from "./mail-compose.a-model.js";
import { parseCustomEmails } from "./mail-compose.a-stream.js";
import { ContactAvatar } from "./mail-compose.b-contact.js";
import type { MailComposeLabels, MailContact } from "./mail-compose.types.js";
import { MCMP_CLS } from "./mail-compose.variants.js";

function PickerOptionRow({
  contact,
  selected,
  onToggle,
}: {
  contact: MailContact;
  selected: boolean;
  onToggle: (c: MailContact) => void;
}) {
  return (
    <button
      type="button"
      data-slot="mcmp-picker-option"
      aria-pressed={selected}
      onClick={() => onToggle(contact)}
      className={MCMP_CLS.pickerOption}
    >
      <ContactAvatar contact={contact} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] leading-4 font-medium text-foreground">
          {contact.name}
        </span>
        <span className="block truncate text-[11px] leading-4 text-muted-foreground">
          {contact.email}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={
          selected
            ? "inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground"
            : "inline-flex size-4 shrink-0 rounded-full border border-border-strong"
        }
      >
        {selected ? <Check size={10} strokeWidth={2.5} /> : null}
      </span>
    </button>
  );
}

function mergeContacts(
  contacts: readonly MailContact[],
  recipients: readonly MailContact[],
): MailContact[] {
  const map = new Map<string, MailContact>();
  for (const c of contacts) map.set(getContactKey(c), c);
  for (const r of recipients) {
    const k = getContactKey(r);
    if (!map.has(k)) map.set(k, r);
  }
  return [...map.values()];
}

function PickerList({
  filtered,
  selectedKeys,
  emptyLabel,
  onToggle,
}: {
  filtered: readonly MailContact[];
  selectedKeys: ReadonlySet<string>;
  emptyLabel: string;
  onToggle: (contact: MailContact) => void;
}) {
  if (filtered.length === 0) {
    return (
      <div className="mt-2 px-2 py-4 text-center text-[12px] text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="mt-2 max-h-[188px] space-y-0.5 overflow-y-auto">
      {filtered.map((c) => (
        <PickerOptionRow
          key={getContactKey(c)}
          contact={c}
          selected={selectedKeys.has(getContactKey(c))}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

function PickerFooter({
  countLabel,
  doneLabel,
  onClose,
}: {
  countLabel: string;
  doneLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
      <span
        data-slot="mcmp-picker-count"
        className="text-[11.5px] text-muted-foreground tabular-nums"
      >
        {countLabel}
      </span>
      <button
        type="button"
        data-slot="mcmp-picker-done"
        onClick={onClose}
        className="inline-flex h-6 cursor-pointer appearance-none items-center rounded-[6px] border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {doneLabel}
      </button>
    </div>
  );
}

function usePickerFilter(
  contacts: readonly MailContact[],
  recipients: readonly MailContact[],
  query: string,
) {
  const selectedKeys = useMemo(() => new Set(recipients.map(getContactKey)), [recipients]);
  const all = useMemo(() => mergeContacts(contacts, recipients), [contacts, recipients]);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? all.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    : all;
  return { selectedKeys, filtered };
}

function PickerSearchInput({
  query,
  placeholder,
  onChange,
  onAddCustom,
  onClose,
}: {
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
  onAddCustom: (added: readonly MailContact[]) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Enter") return;
    const custom = parseCustomEmails(query);
    if (custom.length === 0) return;
    e.preventDefault();
    onAddCustom(custom);
    onChange("");
  };

  return (
    <input
      ref={inputRef}
      type="text"
      data-slot="mcmp-picker-input"
      aria-label={placeholder}
      placeholder={placeholder}
      value={query}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onInputKeyDown}
      className={MCMP_CLS.pickerInput}
    />
  );
}

export function ContactPicker(p: {
  contacts: readonly MailContact[];
  recipients: readonly MailContact[];
  labels: MailComposeLabels;
  onToggle: (contact: MailContact) => void;
  onAddCustom: (added: readonly MailContact[]) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const { selectedKeys, filtered } = usePickerFilter(p.contacts, p.recipients, query);

  return (
    <dialog
      open
      data-slot="mcmp-contact-picker"
      aria-label={p.labels.pickerTitle}
      className={MCMP_CLS.picker}
    >
      <PickerSearchInput
        query={query}
        placeholder={p.labels.pickerSearchPlaceholder}
        onChange={setQuery}
        onAddCustom={p.onAddCustom}
        onClose={p.onClose}
      />
      <PickerList
        filtered={filtered}
        selectedKeys={selectedKeys}
        emptyLabel={p.labels.pickerEmpty}
        onToggle={p.onToggle}
      />
      <PickerFooter
        countLabel={p.labels.pickerSelectedCount(p.recipients.length)}
        doneLabel={p.labels.pickerDone}
        onClose={p.onClose}
      />
    </dialog>
  );
}
