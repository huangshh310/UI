"use client";

/**
 * EmailDraft 的交互状态：正文编辑、语气换档、收件人循环、附件移除与发送/丢弃流程。
 * 发送前校验收件人与正文非空；发送与丢弃后的确认条都可撤回恢复。
 */
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { EmailDraftData, EmailDraftTone } from "./email-draft.types.js";

interface EmailDraftStateOptions {
  draft: EmailDraftData;
  tones: (string | EmailDraftTone)[];
  onSend?: (draft: EmailDraftData) => void;
  onDiscard?: () => void;
  onUndoDiscard?: () => void;
  onToneChange?: (tone: string) => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  onRecipientChange?: (recipient: EmailDraftData["to"][number]) => void;
}

export const normalizeTones = (tones: (string | EmailDraftTone)[]): EmailDraftTone[] =>
  tones.map((tone) => (typeof tone === "string" ? { id: tone, label: tone } : tone));

/** useEmailDraft 返回给卡片渲染层的状态与动作集合 */
export interface EmailDraftState {
  body: string;
  setBody: Dispatch<SetStateAction<string>>;
  toneId: string;
  toneList: EmailDraftTone[];
  recipientIndex: number;
  editing: boolean;
  setEditing: Dispatch<SetStateAction<boolean>>;
  removedAttachments: string[];
  sent: boolean;
  setSent: Dispatch<SetStateAction<boolean>>;
  discarded: boolean;
  canSend: boolean;
  changeTone: (nextId: string) => void;
  cycleRecipient: () => void;
  removeAttachment: (attachmentId: string) => void;
  undoRemoveAttachment: () => void;
  send: () => void;
  discard: () => void;
  undoDiscard: () => void;
}

/** 正文与语气档位：换档时若档位自带文案则替换正文 */
const useToneState = (
  draft: EmailDraftData,
  toneList: EmailDraftTone[],
  onToneChange?: (tone: string) => void,
) => {
  const initialTone =
    toneList.find((tone) => tone.label === draft.tone || tone.id === draft.tone) ?? toneList[0];

  const [toneId, setToneId] = useState(initialTone?.id ?? "");
  const [body, setBody] = useState(initialTone?.body ?? draft.body);

  const changeTone = (nextId: string) => {
    const next = toneList.find((tone) => tone.id === nextId);
    if (!next || next.id === toneId) return;
    setToneId(next.id);
    if (next.body !== undefined) setBody(next.body);
    onToneChange?.(next.label);
  };

  return { toneId, body, setBody, changeTone };
};

/** 收件人循环：不少于两个候选时才允许点击切换 */
const useRecipientCycle = (
  draft: EmailDraftData,
  onRecipientChange?: (recipient: EmailDraftData["to"][number]) => void,
) => {
  const [recipientIndex, setRecipientIndex] = useState(0);

  const cycleRecipient = () => {
    if (draft.to.length < 2) return;
    const nextIndex = (recipientIndex + 1) % draft.to.length;
    setRecipientIndex(nextIndex);
    const recipient = draft.to[nextIndex];
    if (recipient) onRecipientChange?.(recipient);
  };

  return { recipientIndex, cycleRecipient };
};

/** 附件移除：维护被移除 id 列表，撤回时弹出最后一项 */
const useAttachmentRemoval = (onRemoveAttachment?: (attachmentId: string) => void) => {
  const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);

  const removeAttachment = (attachmentId: string) => {
    setRemovedAttachments((prev) => (prev.includes(attachmentId) ? prev : [...prev, attachmentId]));
    onRemoveAttachment?.(attachmentId);
  };

  const undoRemoveAttachment = () => {
    setRemovedAttachments((prev) => prev.slice(0, -1));
  };

  return { removedAttachments, removeAttachment, undoRemoveAttachment };
};

/** 丢弃与恢复 */
const useDiscardState = (onDiscard?: () => void, onUndoDiscard?: () => void) => {
  const [discarded, setDiscarded] = useState(false);

  const discard = () => {
    setDiscarded(true);
    onDiscard?.();
  };

  const undoDiscard = () => {
    setDiscarded(false);
    onUndoDiscard?.();
  };

  return { discarded, discard, undoDiscard };
};

/** 发送负载：当前正文与语气、循环选中的收件人、剔除已移除的附件 */
const buildSendPayload = (
  draft: EmailDraftData,
  body: string,
  toneLabel: string | undefined,
  recipientIndex: number,
  removedAttachments: string[],
): EmailDraftData => {
  const recipient = draft.to[Math.min(recipientIndex, draft.to.length - 1)];
  return {
    ...draft,
    body,
    tone: toneLabel,
    to: recipient ? [recipient] : [],
    attachments: draft.attachments?.filter((file) => !removedAttachments.includes(file.id)),
  };
};

export const useEmailDraft = ({
  draft,
  tones,
  onSend,
  onDiscard,
  onUndoDiscard,
  onToneChange,
  onRemoveAttachment,
  onRecipientChange,
}: EmailDraftStateOptions): EmailDraftState => {
  const toneList = normalizeTones(tones);
  const { toneId, body, setBody, changeTone } = useToneState(draft, toneList, onToneChange);
  const { recipientIndex, cycleRecipient } = useRecipientCycle(draft, onRecipientChange);
  const [editing, setEditing] = useState(false);
  const [sent, setSent] = useState(false);
  const { removedAttachments, removeAttachment, undoRemoveAttachment } =
    useAttachmentRemoval(onRemoveAttachment);
  const { discarded, discard, undoDiscard } = useDiscardState(onDiscard, onUndoDiscard);

  const activeTone = toneList.find((tone) => tone.id === toneId) ?? toneList[0];
  const canSend = draft.to.length > 0 && body.trim().length > 0 && !sent && !discarded;

  const send = () => {
    if (!canSend) return;
    onSend?.(buildSendPayload(draft, body, activeTone?.label, recipientIndex, removedAttachments));
    setSent(true);
  };

  return {
    body,
    setBody,
    toneId,
    toneList,
    recipientIndex,
    editing,
    setEditing,
    removedAttachments,
    sent,
    setSent,
    discarded,
    canSend,
    changeTone,
    cycleRecipient,
    removeAttachment,
    undoRemoveAttachment,
    send,
    discard,
    undoDiscard,
  };
};
