"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildChipLookup,
  buildMailDraftKey,
  buildToneLookup,
  DEFAULT_MAIL_MODELS,
  getContactKey,
  isDraftBlank,
  parseMailBodyText,
  serializeMailBody,
} from "./mail-compose.a-model.js";
import { countMailStreamUnits, sliceMailStream } from "./mail-compose.a-stream.js";
import type {
  MailComposeData,
  MailComposeDraft,
  MailComposeLabels,
  MailComposeSurface,
  MailContact,
  MailModel,
  MailSegment,
} from "./mail-compose.types.js";

export interface MailCardViewProps {
  data: MailComposeData;
  surface: MailComposeSurface;
  writing: boolean;
  speed: number;
  reducedMotion: boolean;
  labels: MailComposeLabels;
  onWritten?: () => void;
  onModelChange?: (model: MailModel) => void;
  onDraft?: (model?: MailModel) => void;
  onPrompt?: (prompt: string, model?: MailModel) => void;
  onChange?: (draft: MailComposeDraft) => void;
  onRecipientsChange?: (recipients: readonly MailContact[]) => void;
  onAttach?: (files: readonly File[]) => void;
  onSend?: (draft: MailComposeDraft, attachments: readonly File[]) => void;
  onDiscard?: () => void;
}

export function useMailStream(
  writing: boolean,
  speed: number,
  reducedMotion: boolean,
  subject: string,
  lines: readonly (readonly MailSegment[])[],
  onWritten?: () => void,
) {
  const total = useMemo(() => countMailStreamUnits(subject, lines), [subject, lines]);
  const streamKey = `${writing ? 1 : 0}\u0000${subject}\u0000${serializeMailBody(lines)}`;
  const [state, setState] = useState({ key: streamKey, shown: writing ? 0 : total });
  const onWrittenRef = useRef(onWritten);
  useEffect(() => {
    onWrittenRef.current = onWritten;
  }, [onWritten]);

  const shown = !writing || reducedMotion ? total : state.key === streamKey ? state.shown : 0;

  useEffect(() => {
    if (!writing) return;
    if (reducedMotion || total === 0) {
      const id = window.setTimeout(() => onWrittenRef.current?.(), 0);
      return () => window.clearTimeout(id);
    }
    const intervalMs = Math.max(16, Math.round(1000 / Math.max(1, speed)));
    let current = 0;
    const id = window.setInterval(() => {
      current += 1;
      const next = Math.min(total, current);
      setState({ key: streamKey, shown: next });
      if (next >= total) {
        window.clearInterval(id);
        onWrittenRef.current?.();
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [writing, reducedMotion, total, speed, streamKey]);

  return useMemo(() => sliceMailStream(subject, lines, shown), [subject, lines, shown]);
}

export function useCardSendShortcut(getEl: () => HTMLElement | null, onSend: () => void) {
  const sendRef = useRef(onSend);
  useEffect(() => {
    sendRef.current = onSend;
  }, [onSend]);
  useEffect(() => {
    const el = getEl();
    if (!el) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        sendRef.current();
      }
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [getEl]);
}

export function useMailModelPicker(
  data: MailComposeData,
  onModelChange?: (model: MailModel) => void,
) {
  const models = data.models ?? DEFAULT_MAIL_MODELS;
  const seed = data.modelId ?? models[0]?.id;
  const [sel, setSel] = useState({ seed, id: seed });
  const activeId = sel.seed === seed ? sel.id : seed;
  const activeModel = models.find((m) => m.id === activeId) ?? models[0];
  const selectModel = (model: MailModel) => {
    setSel({ seed, id: model.id });
    onModelChange?.(model);
  };
  return { models, activeModel, selectModel };
}

function useMailAttachments(onAttach?: (files: readonly File[]) => void) {
  const [attachments, setAttachments] = useState<readonly File[]>([]);
  const addFiles = (added: readonly File[]) => {
    const next = [...attachments, ...added];
    setAttachments(next);
    onAttach?.(next);
  };
  const removeFile = (idx: number) => {
    const next = attachments.filter((_, i) => i !== idx);
    setAttachments(next);
    onAttach?.(next);
  };
  const clearFiles = () => setAttachments([]);
  return { attachments, addFiles, removeFile, clearFiles };
}

function useMailRecipients(
  initialTo: readonly MailContact[],
  onRecipientsChange?: (recipients: readonly MailContact[]) => void,
) {
  const rcpKey = initialTo.map(getContactKey).join("|");
  const [rcp, setRcp] = useState({ key: rcpKey, list: initialTo });
  const recipients = rcp.key === rcpKey ? rcp.list : initialTo;
  const updateRecipients = (next: readonly MailContact[]) => {
    setRcp({ key: rcpKey, list: next });
    onRecipientsChange?.(next);
  };
  return { recipients, updateRecipients };
}

function useMailBodyEditor(
  lines: readonly (readonly MailSegment[])[],
  onApplyText: (value: string) => void,
) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const startEdit = () => {
    setEditText(serializeMailBody(lines));
    setEditing(true);
  };
  const setBodyText = (value: string) => {
    setEditText(value);
    onApplyText(value);
  };
  return { editing, setEditing, editText, setEditText, startEdit, setBodyText };
}

export function useMailDraftFields(p: MailCardViewProps) {
  const draftKey = buildMailDraftKey(p.data);
  const toneMap = useMemo(() => buildToneLookup(p.data.body), [p.data.body]);
  const chipMap = useMemo(() => buildChipLookup(p.data.body), [p.data.body]);
  const [rawDraft, setRawDraft] = useState({
    key: draftKey,
    subject: p.data.subject,
    lines: p.data.body,
    sent: false,
  });
  const [announcement, setAnnouncement] = useState("");
  const files = useMailAttachments(p.onAttach);
  const { recipients, updateRecipients } = useMailRecipients(p.data.to, p.onRecipientsChange);
  const draft =
    rawDraft.key === draftKey
      ? rawDraft
      : { key: draftKey, subject: p.data.subject, lines: p.data.body, sent: false };
  const blank = isDraftBlank(draft.subject, draft.lines);
  const emitChange = (subject: string, lines: readonly (readonly MailSegment[])[]) =>
    p.onChange?.({ subject, body: serializeMailBody(lines), lines, recipients });
  const setSubject = (subject: string) => {
    setRawDraft({ key: draftKey, subject, lines: draft.lines, sent: false });
    emitChange(subject, draft.lines);
  };
  const editor = useMailBodyEditor(draft.lines, (value) => {
    const nextLines = parseMailBodyText(value, toneMap, chipMap);
    setRawDraft({ key: draftKey, subject: draft.subject, lines: nextLines, sent: false });
    emitChange(draft.subject, nextLines);
  });
  return {
    draftKey,
    draft,
    recipients,
    blank,
    announcement,
    setAnnouncement,
    files,
    setRawDraft,
    setSubject,
    updateRecipients,
    emitChange,
    ...editor,
  };
}

export function useMailCardActions(
  p: MailCardViewProps,
  f: ReturnType<typeof useMailDraftFields>,
  activeModel: MailModel | undefined,
  onFocusPrompt: () => void,
) {
  const handleSend = () => {
    if (p.writing || f.draft.sent || f.blank) return;
    f.setEditing(false);
    f.setRawDraft({ ...f.draft, key: f.draftKey, sent: true });
    f.setAnnouncement(p.labels.sentAnnouncement);
    const payload: MailComposeDraft = {
      subject: f.draft.subject,
      body: serializeMailBody(f.draft.lines),
      lines: f.draft.lines,
      recipients: f.recipients,
    };
    p.onSend?.(payload, f.files.attachments);
  };
  const handleDiscard = () => {
    f.setEditing(false);
    f.setEditText("");
    f.files.clearFiles();
    f.setRawDraft({ key: f.draftKey, subject: "", lines: [], sent: false });
    f.setAnnouncement(p.labels.discardedAnnouncement);
    p.onDiscard?.();
    f.emitChange("", []);
  };
  const handleDraft = () => {
    f.setEditing(false);
    if (p.onDraft) p.onDraft(activeModel);
    else if (p.onPrompt) onFocusPrompt();
  };
  return { handleSend, handleDiscard, handleDraft };
}
