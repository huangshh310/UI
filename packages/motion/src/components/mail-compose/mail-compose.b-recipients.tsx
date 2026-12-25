"use client";

import { UserPlus } from "lucide-react";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { getContactKey, MCMP_MAX_VISIBLE_RECIPIENTS } from "./mail-compose.a-model.js";
import {
  ContactAvatar,
  ContactPopover,
  OverflowRecipientsChip,
  RecipientChip,
} from "./mail-compose.b-contact.js";
import { ContactPicker } from "./mail-compose.b-picker.js";
import type { MailComposeLabels, MailContact, MailHeaderProps } from "./mail-compose.types.js";
import { MCMP_CLS } from "./mail-compose.variants.js";

function useDismissLayer(
  open: boolean,
  getContainer: () => HTMLElement | null,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const box = getContainer();
      if (box && !box.contains(e.target as Node)) onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, getContainer, onClose]);
}

function useRecipientListActions(
  recipients: readonly MailContact[],
  onRecipientsChange: (next: readonly MailContact[]) => void,
  onAfterRemove: (removedKey: string, nextLen: number) => void,
) {
  const removeRecipient = (target: MailContact) => {
    const key = getContactKey(target);
    const next = recipients.filter((c) => getContactKey(c) !== key);
    onRecipientsChange(next);
    onAfterRemove(key, next.length);
  };
  const toggleRecipient = (target: MailContact) => {
    const key = getContactKey(target);
    const exists = recipients.some((c) => getContactKey(c) === key);
    onRecipientsChange(
      exists ? recipients.filter((c) => getContactKey(c) !== key) : [...recipients, target],
    );
  };
  const addCustom = (added: readonly MailContact[]) => {
    const seen = new Set(recipients.map(getContactKey));
    const unique = added.filter((c) => !seen.has(getContactKey(c)));
    if (unique.length > 0) onRecipientsChange([...recipients, ...unique]);
  };
  return { removeRecipient, toggleRecipient, addCustom };
}

function useHeaderPopovers(
  recipients: readonly MailContact[],
  onRecipientsChange: (next: readonly MailContact[]) => void,
) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const toggleContact = (key: string) => {
    setOverflowOpen(false);
    setPickerOpen(false);
    setOpenKey((cur) => (cur === key ? null : key));
  };
  const toggleOverflow = () => {
    setOpenKey(null);
    setPickerOpen(false);
    setOverflowOpen((v) => !v);
  };
  const togglePicker = () => {
    setOpenKey(null);
    setOverflowOpen(false);
    setPickerOpen((v) => !v);
  };
  const list = useRecipientListActions(recipients, onRecipientsChange, (key, len) => {
    if (openKey === key) setOpenKey(null);
    if (len <= MCMP_MAX_VISIBLE_RECIPIENTS) setOverflowOpen(false);
  });

  return {
    openKey,
    setOpenKey,
    overflowOpen,
    setOverflowOpen,
    pickerOpen,
    setPickerOpen,
    toggleContact,
    toggleOverflow,
    togglePicker,
    ...list,
  };
}

function FromRow(p: {
  from: MailContact;
  open: boolean;
  labels: MailComposeLabels;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className={MCMP_CLS.headerRow}>
      <span className={MCMP_CLS.rowLabel}>{p.labels.fromLabel}</span>
      <div className={MCMP_CLS.chipList}>
        <span className="relative inline-flex">
          <button
            type="button"
            data-slot="mcmp-from-chip"
            aria-expanded={p.open}
            onClick={p.onToggle}
            className={MCMP_CLS.fromChip}
          >
            <ContactAvatar contact={p.from} size="sm" />
            <span className="max-w-[180px] truncate">{p.from.name}</span>
          </button>
          {p.open ? (
            <ContactPopover contact={p.from} labels={p.labels} onClose={p.onClose} />
          ) : null}
        </span>
      </div>
    </div>
  );
}

function AddRecipientButton({
  addBtnRef,
  expanded,
  label,
  onClick,
}: {
  addBtnRef: RefObject<HTMLButtonElement | null>;
  expanded: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      ref={addBtnRef}
      type="button"
      data-slot="mcmp-add-recipient"
      aria-expanded={expanded}
      onClick={onClick}
      className={MCMP_CLS.addBtn}
    >
      <UserPlus size={13} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function ToRow({
  recipients,
  labels,
  h,
  addBtnRef,
}: {
  recipients: readonly MailContact[];
  labels: MailComposeLabels;
  h: ReturnType<typeof useHeaderPopovers>;
  addBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  const visible = recipients.slice(0, MCMP_MAX_VISIBLE_RECIPIENTS);
  const overflow = recipients.slice(MCMP_MAX_VISIBLE_RECIPIENTS);
  return (
    <div className={MCMP_CLS.headerRow}>
      <span className={MCMP_CLS.rowLabel}>{labels.toLabel}</span>
      <div className={MCMP_CLS.chipList}>
        {visible.map((c) => (
          <RecipientChip
            key={getContactKey(c)}
            contact={c}
            open={h.openKey === getContactKey(c)}
            labels={labels}
            onToggle={() => h.toggleContact(getContactKey(c))}
            onClose={() => h.setOpenKey(null)}
            onRemove={() => h.removeRecipient(c)}
          />
        ))}
        {overflow.length > 0 ? (
          <OverflowRecipientsChip
            overflow={overflow}
            open={h.overflowOpen}
            labels={labels}
            onToggle={h.toggleOverflow}
            onRemove={h.removeRecipient}
          />
        ) : null}
        <AddRecipientButton
          addBtnRef={addBtnRef}
          expanded={h.pickerOpen}
          label={labels.addRecipient}
          onClick={h.togglePicker}
        />
      </div>
    </div>
  );
}

export function MailHeader(p: MailHeaderProps) {
  const h = useHeaderPopovers(p.recipients, p.onRecipientsChange);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);
  const getBox = useCallback(() => headerRef.current, []);
  const closeAll = useCallback(() => {
    const wasPicker = h.pickerOpen;
    h.setOpenKey(null);
    h.setOverflowOpen(false);
    h.setPickerOpen(false);
    if (wasPicker) addBtnRef.current?.focus();
  }, [h]);
  useDismissLayer(h.openKey !== null || h.overflowOpen || h.pickerOpen, getBox, closeAll);
  const fromKey = `from::${getContactKey(p.from)}`;

  return (
    <div ref={headerRef} data-slot="mcmp-header" className={MCMP_CLS.headerWrap}>
      <FromRow
        from={p.from}
        open={h.openKey === fromKey}
        labels={p.labels}
        onToggle={() => h.toggleContact(fromKey)}
        onClose={() => h.setOpenKey(null)}
      />
      <ToRow recipients={p.recipients} labels={p.labels} h={h} addBtnRef={addBtnRef} />
      {h.pickerOpen ? (
        <ContactPicker
          contacts={p.contacts}
          recipients={p.recipients}
          labels={p.labels}
          onToggle={h.toggleRecipient}
          onAddCustom={h.addCustom}
          onClose={closeAll}
        />
      ) : null}
    </div>
  );
}
