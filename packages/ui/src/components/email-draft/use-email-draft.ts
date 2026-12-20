"use client";

/**
 * EmailDraft 的交互状态：正文、语气、收件人与流程阶段均支持受控与非受控；
 * 附件移除、发送与丢弃只在使用者提供回调时生效，发送结果以 onSend 的返回值为准。
 */
import { useCallback, useState } from "react";
import {
  buildSendPayload,
  isPromiseLike,
  normalizeTones,
  resolveInitialTone,
  resolveRecipient,
} from "./email-draft.model.js";
import type {
  EmailDraftBaseProps,
  EmailDraftData,
  EmailDraftPhase,
  EmailDraftRecipient,
  EmailDraftTone,
} from "./email-draft.types.js";

/** 受控/非受控通用状态：controlled 为 undefined 时走内部状态，内部状态未设置时取 fallback */
const useControllable = <T>(
  controlled: T | undefined,
  initial: T | undefined,
  onChange?: (next: T) => void,
): [T | undefined, (next: T) => void] => {
  const [inner, setInner] = useState(initial);
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ?? inner, set];
};

/** useEmailDraft 返回给卡片渲染层的状态与动作集合 */
export interface EmailDraftState {
  body: string;
  setBody: (body: string) => void;
  toneList: EmailDraftTone[];
  activeTone: EmailDraftTone | undefined;
  recipient: EmailDraftRecipient | undefined;
  editing: boolean;
  setEditing: (editing: boolean | ((prev: boolean) => boolean)) => void;
  removedAttachments: string[];
  phase: EmailDraftPhase;
  canSend: boolean;
  changeTone: (nextId: string) => void;
  cycleRecipient: () => void;
  removeAttachment: (attachmentId: string) => void;
  restoreAttachment: (attachmentId: string) => void;
  send: () => void;
  discard: () => void;
  undoDiscard: () => void;
  undoSend: () => void;
}

type Options = EmailDraftBaseProps & { draft: EmailDraftData | undefined };

/** 正文与语气：换档时若档位自带文案则替换正文 */
const useToneAndBody = (props: Options) => {
  const toneList = normalizeTones(props.tones ?? []);
  const [toneId, setToneId] = useControllable(props.tone, props.defaultTone, props.onToneChange);
  const [bodyValue, setBody] = useControllable(props.body, props.defaultBody, props.onBodyChange);
  const activeTone =
    toneList.find((tone) => tone.id === toneId) ?? resolveInitialTone(toneList, props.draft?.tone);
  const body = bodyValue ?? activeTone?.body ?? props.draft?.body ?? "";

  const changeTone = (nextId: string) => {
    const next = toneList.find((tone) => tone.id === nextId);
    if (!next || next.id === activeTone?.id) return;
    setToneId(next.id);
    if (next.body !== undefined) setBody(next.body);
    else if (bodyValue === undefined) setBody(body);
  };

  return { toneList, activeTone, body, setBody, changeTone };
};

/** 收件人循环：不少于两个候选时才允许切换 */
const useRecipientCycle = (props: Options) => {
  const [email, setEmail] = useControllable(props.recipient, props.defaultRecipient);
  const to = props.draft?.to ?? [];
  const recipient = resolveRecipient(to, email);

  const cycleRecipient = () => {
    if (to.length < 2 || !recipient) return;
    const next = to[(to.indexOf(recipient) + 1) % to.length];
    if (!next) return;
    setEmail(next.email);
    props.onRecipientChange?.(next);
  };

  return { recipient, cycleRecipient };
};

/** 附件移除：维护被移除 id 列表，恢复时移出列表 */
const useAttachmentRemoval = (props: Options) => {
  const [removedAttachments, setRemoved] = useState<string[]>([]);
  const removeAttachment = (attachmentId: string) => {
    if (!props.onRemoveAttachment) return;
    setRemoved((prev) => (prev.includes(attachmentId) ? prev : [...prev, attachmentId]));
    props.onRemoveAttachment(attachmentId);
  };
  const restoreAttachment = (attachmentId: string) => {
    if (!props.onRestoreAttachment) return;
    setRemoved((prev) => prev.filter((id) => id !== attachmentId));
    props.onRestoreAttachment(attachmentId);
  };
  return { removedAttachments, removeAttachment, restoreAttachment };
};

/** 流程阶段：发送以 onSend 的返回值决定结果，丢弃与撤回只在有回调时生效 */
const usePhaseActions = (props: Options, sendPayload: () => EmailDraftData | undefined) => {
  const [phaseValue, setPhase] = useControllable(
    props.phase,
    props.defaultPhase,
    props.onPhaseChange,
  );
  const phase = phaseValue ?? "draft";

  const send = () => {
    const payload = sendPayload();
    if (!payload || !props.onSend || phase !== "draft") return;
    const result = props.onSend(payload);
    if (!isPromiseLike(result)) return setPhase("sent");
    setPhase("sending");
    result.then(
      () => setPhase("sent"),
      () => setPhase("draft"),
    );
  };
  const runThen = (callback: (() => void) | undefined, next: EmailDraftPhase) => () => {
    if (!callback) return;
    setPhase(next);
    callback();
  };

  return {
    phase,
    send,
    discard: runThen(props.onDiscard, "discarded"),
    undoDiscard: runThen(props.onUndoDiscard, "draft"),
    undoSend: runThen(props.onUndoSend, "draft"),
  };
};

export const useEmailDraft = (props: Options): EmailDraftState => {
  const { toneList, activeTone, body, setBody, changeTone } = useToneAndBody(props);
  const { recipient, cycleRecipient } = useRecipientCycle(props);
  const { removedAttachments, removeAttachment, restoreAttachment } = useAttachmentRemoval(props);
  const [editing, setEditing] = useState(false);
  const draft = props.draft;
  const ready = Boolean(draft && recipient && body.trim().length > 0);
  const actions = usePhaseActions(props, () =>
    ready && draft
      ? buildSendPayload(draft, body, activeTone, recipient, removedAttachments)
      : undefined,
  );

  return {
    body,
    setBody,
    toneList,
    activeTone,
    recipient,
    editing,
    setEditing,
    removedAttachments,
    canSend: ready && actions.phase === "draft",
    changeTone,
    cycleRecipient,
    removeAttachment,
    restoreAttachment,
    ...actions,
  };
};
