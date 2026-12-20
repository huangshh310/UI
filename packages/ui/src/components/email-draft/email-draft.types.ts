/**
 * EmailDraft 的类型定义：智能体起草、等待人工确认发送的续费邮件。
 * 含订阅摘要、循环切换的候选收件人、可移除附件、行内编辑正文与三档语气切换。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 收件人 */
export interface EmailDraftRecipient {
  /** 显示名称 */
  name: string;
  /** 邮箱地址 */
  email: string;
}

/** 附件 */
export interface EmailDraftAttachment {
  /** 稳定标识 */
  id: string;
  /** 文件名 */
  name: string;
  /** 大小文案，例如「248 KB」 */
  size?: string;
}

/** 语气档位：携带该语气下的正文文案 */
export interface EmailDraftTone {
  /** 稳定标识 */
  id: string;
  /** pill 按钮文案 */
  label: string;
  /** 切换到该语气时替换正文的文案；省略时保留当前正文 */
  body?: string;
}

/** 邮件内容 */
export interface EmailDraftData {
  /** 订阅编号，例如「SUB-1182」；提供时渲染顶部摘要区 */
  ref?: string;
  /** 公司或订阅名称 */
  company?: string;
  /** 金额文案，例如「$8,900」 */
  amount?: string;
  /** 续费倒计时文案，例如「5 天后续费」；渲染为 amber 徽章 */
  renewsIn?: string;
  /** 发起智能体名称，例如「续费助手」 */
  agent?: string;
  /** 候选收件人列表，点击收件人行循环切换 */
  to: EmailDraftRecipient[];
  /** 主题 */
  subject: string;
  /** 正文；支持 [文本] 语法渲染为下划线文本 */
  body: string;
  /** 当前语气，例如「简洁」 */
  tone?: string;
  /** 附件 */
  attachments?: EmailDraftAttachment[];
}

/** 草稿流程阶段：编辑中、发送中（onSend 返回的 Promise 未结束）、已发送、已丢弃 */
export type EmailDraftPhase = "draft" | "sending" | "sent" | "discarded";

/** onSend 的返回值：返回 Promise 时组件进入发送中，兑现后进入已发送，拒绝则回到编辑 */
export type EmailDraftSendResult = void | PromiseLike<unknown>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface EmailDraftLabels extends DataStateLabels {
  /** 卡片区域的可访问名称 */
  region: string;
  /** 主题行 */
  subject: (subject: string) => string;
  /** 收件人行标签 */
  recipient: string;
  /** 移除附件按钮的可访问名称 */
  removeAttachment: (name: string) => string;
  /** 附件移除后的提示前缀 */
  attachmentRemoved: string;
  /** 撤回按钮 */
  undo: string;
  /** 语气分组的可访问名称 */
  toneGroup: string;
  /** 页脚就绪状态 */
  pending: string;
  /** 丢弃按钮 */
  discard: string;
  /** 发送按钮 */
  send: string;
  /** 发送中按钮文字 */
  sending: string;
  /** 发送快捷键提示 */
  sendShortcut: string;
  /** 发送成功提示 */
  sent: (recipientName?: string) => string;
  /** 丢弃后的折叠条文案 */
  discarded: string;
  /** 正文编辑框的可访问名称 */
  body: string;
}

export interface EmailDraftBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 可选语气列表；支持纯文案数组或携带正文的 EmailDraftTone 数组；为空时不渲染语气切换 */
  tones?: (string | EmailDraftTone)[];
  /** 受控的当前语气 id（纯文案语气的 id 即文案本身） */
  tone?: string;
  /** 非受控的初始语气 id；缺省时匹配 data.tone，否则取第一项 */
  defaultTone?: string;
  /** 切换语气时触发，回传语气 id */
  onToneChange?: (toneId: string) => void;
  /** 受控正文 */
  body?: string;
  /** 非受控的初始正文；缺省时取当前语气自带正文或 data.body */
  defaultBody?: string;
  /** 编辑正文或切换语气替换正文时触发 */
  onBodyChange?: (body: string) => void;
  /** 受控的当前收件人邮箱 */
  recipient?: string;
  /** 非受控的初始收件人邮箱；缺省取 data.to[0] */
  defaultRecipient?: string;
  /** 切换收件人时触发 */
  onRecipientChange?: (recipient: EmailDraftRecipient) => void;
  /** 受控的流程阶段 */
  phase?: EmailDraftPhase;
  /** 非受控的初始阶段，默认 "draft" */
  defaultPhase?: EmailDraftPhase;
  /** 流程阶段变化时触发 */
  onPhaseChange?: (phase: EmailDraftPhase) => void;
  /** 发送：携带当前编辑后的内容；提供时才渲染发送按钮与 ⌘/Ctrl + Enter 快捷键 */
  onSend?: (draft: EmailDraftData) => EmailDraftSendResult;
  /** 撤回已发送：提供时已发送提示条渲染撤回按钮 */
  onUndoSend?: () => void;
  /** 丢弃：提供时才渲染丢弃按钮 */
  onDiscard?: () => void;
  /** 恢复已丢弃的草稿：提供时丢弃提示条渲染撤回按钮 */
  onUndoDiscard?: () => void;
  /** 移除附件：提供时附件 chip 渲染移除按钮 */
  onRemoveAttachment?: (attachmentId: string) => void;
  /** 恢复已移除的附件：提供时移除提示渲染撤回按钮 */
  onRestoreAttachment?: (attachmentId: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<EmailDraftLabels>;
}

export type EmailDraftProps<TSource = EmailDraftData> = EmailDraftBaseProps &
  DataSourceProps<EmailDraftData, TSource>;
