/**
 * EmailDraft 的默认文案与纯函数：语气归一、初始正文推导与发送负载。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  EmailDraftData,
  EmailDraftLabels,
  EmailDraftRecipient,
  EmailDraftSendResult,
  EmailDraftTone,
} from "./email-draft.types.js";

export const DEFAULT_EMAIL_DRAFT_LABELS: EmailDraftLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无草稿",
  region: "邮件草稿",
  subject: (subject) => `主题：${subject}`,
  recipient: "收件人",
  removeAttachment: (name) => `移除附件 ${name}`,
  attachmentRemoved: "已移除附件",
  undo: "撤回",
  toneGroup: "语气",
  pending: "待审核",
  discard: "丢弃",
  send: "发送邮件",
  sending: "发送中…",
  sendShortcut: "⌘ Enter",
  sent: (recipientName) => (recipientName ? `已发送给 ${recipientName}` : "已发送邮件"),
  discarded: "草稿已丢弃",
  body: "邮件正文",
};

export const normalizeTones = (tones: (string | EmailDraftTone)[]): EmailDraftTone[] =>
  tones.map((tone) => (typeof tone === "string" ? { id: tone, label: tone } : tone));

/** 初始语气：data.tone 匹配 id 或 label，否则取第一项 */
export const resolveInitialTone = (
  toneList: EmailDraftTone[],
  draftTone: string | undefined,
): EmailDraftTone | undefined =>
  toneList.find((tone) => tone.id === draftTone || tone.label === draftTone) ?? toneList[0];

/** 当前收件人：按邮箱匹配，找不到时回退到第一位 */
export const resolveRecipient = (
  to: EmailDraftRecipient[],
  email: string | undefined,
): EmailDraftRecipient | undefined => to.find((item) => item.email === email) ?? to[0];

export const isPromiseLike = (value: EmailDraftSendResult): value is PromiseLike<unknown> =>
  typeof value === "object" && value !== null && typeof value.then === "function";

/** 发送负载：当前正文与语气、选中的收件人、剔除已移除的附件 */
export const buildSendPayload = (
  draft: EmailDraftData,
  body: string,
  tone: EmailDraftTone | undefined,
  recipient: EmailDraftRecipient | undefined,
  removedAttachments: string[],
): EmailDraftData => ({
  ...draft,
  body,
  tone: tone?.label ?? draft.tone,
  to: recipient ? [recipient] : [],
  attachments: draft.attachments?.filter((file) => !removedAttachments.includes(file.id)),
});
