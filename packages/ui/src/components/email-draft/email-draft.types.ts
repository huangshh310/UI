/**
 * EmailDraft 的类型定义：智能体起草、等待人工确认发送的续费邮件。
 * 含订阅摘要、循环切换的候选收件人、可移除附件、行内编辑正文与三档语气切换。
 */
import type { ComponentProps } from "react";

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

export interface EmailDraftProps extends Omit<ComponentProps<"section">, "title"> {
  /** 初始草稿 */
  draft: EmailDraftData;
  /** 可选语气列表；支持纯文案数组或携带正文的 EmailDraftTone 数组 */
  tones?: (string | EmailDraftTone)[];
  /** 点击发送时触发，携带当前编辑后的内容 */
  onSend?: (draft: EmailDraftData) => void;
  /** 点击丢弃时触发 */
  onDiscard?: () => void;
  /** 从丢弃状态恢复时触发 */
  onUndoDiscard?: () => void;
  /** 切换语气时触发（回传 tone 的 label） */
  onToneChange?: (tone: string) => void;
  /** 移除附件时触发 */
  onRemoveAttachment?: (attachmentId: string) => void;
  /** 切换收件人时触发 */
  onRecipientChange?: (recipient: EmailDraftRecipient) => void;
}
