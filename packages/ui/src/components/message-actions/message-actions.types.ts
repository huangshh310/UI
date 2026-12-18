import type { ComponentProps, ReactNode } from "react";

export type MessageActionItemKey = "copy" | "regenerate" | "feedback" | "speak";

export type MessageActionsSurface = "clean" | "classic";

export type MessageFeedbackVote = "up" | "down" | null;

export interface MessageFeedbackReason {
  id: string;
  label: string;
  /** 选中后在下方展开单行自由文本输入框 */
  requiresInput?: boolean;
}

export interface MessageFeedbackDetail {
  version: number;
  reasonId?: string;
  reasonLabel?: string;
  customText?: string;
}

export interface MessageVersionTextProps extends ComponentProps<"div"> {
  /** 当前展示的文本内容 */
  text: string;
  /** 版本标识，变化时触发微模糊跨淡过渡 */
  versionKey?: string | number;
}

export interface MessageActionsProps extends Omit<ComponentProps<"div">, "onCopy"> {
  /** 当前消息纯文本；传入 text 或任意声明式交互回调时启用完整工具栏模式 */
  text?: string;
  /** 启用的核心操作顺序，默认 ["copy", "regenerate", "feedback", "speak"] */
  actions?: readonly MessageActionItemKey[];
  /** 视觉预设：clean（极简无托盘）或 classic（灰底托盘 + 内嵌反馈子卡） */
  surface?: MessageActionsSurface;
  /** 静默模式：未交互时淡化，悬停/聚焦宿主消息或激活状态时恢复高亮；默认在声明式模式下为 true */
  quiet?: boolean;
  /** 兼容旧版 MessageActions 的悬停显隐属性 */
  revealOnHover?: boolean;
  /** 版本总数或版本文本数组；>= 2 时在重新生成右侧展开版本切换器 */
  versions?: number | readonly string[];
  /** 受控当前版本索引（0-based） */
  version?: number;
  /** 非受控初始版本索引（默认最新版本） */
  defaultVersion?: number;
  /** 切换版本回调 */
  onVersionChange?: (index: number) => void;
  /** 复制按钮回调 */
  onCopy?: (text: string) => void;
  /** 重新生成回调 */
  onRegenerate?: () => void;
  /** 受控重新生成进行中状态（图标持续旋转并保持操作栏常亮） */
  regenerating?: boolean;
  /** 投票与原因提交回调（点踩即时触发一次，提交原因后携 detail 再触发一次） */
  onFeedback?: (vote: MessageFeedbackVote, detail?: MessageFeedbackDetail) => void;
  /** 自定义点踩原因列表 */
  reasons?: readonly MessageFeedbackReason[];
  /** 朗读状态切换回调 */
  onSpeak?: (speaking: boolean, text: string) => void;
  /** 受控朗读状态 */
  speaking?: boolean;
  /** 非受控模拟朗读时长（ms），默认按文本长度估算且至少 2600ms */
  speakDuration?: number;
  /** 反馈面板标题，默认「哪里不够理想？」 */
  feedbackTitle?: string;
  /** 操作栏无障碍分组名称，默认「消息操作」 */
  label?: string;
  /** 核心操作右侧的扩展槽（如分享、分支或更多菜单） */
  extraActions?: ReactNode;
}
