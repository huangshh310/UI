export type AiChatThreadVariant = "card" | "seamless" | "compact";

export interface AiChatThinkingStep {
  title: string;
  detail: string;
}

export interface AiChatThinking {
  duration: string;
  defaultOpen?: boolean;
  steps: AiChatThinkingStep[];
}

export interface AiChatWebSearch {
  query: string;
  resultsCount: number;
  duration: string;
}

export interface AiChatCitation {
  monogram: string;
  label: string;
  href?: string;
  /** 可选来源摘要，点击来源胶囊时展开核验 */
  snippet?: string;
}

export interface AiChatAttachment {
  title: string;
  subtitle: string;
  meta?: string;
}

export interface AiChatTable {
  headers: string[];
  rows: string[][];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 消息上方居中水平分隔提示（如 "今天" / "新话题"） */
  divider?: string;
  /** 可折叠过程轨迹（默认收起，与 webSearch 合并为单行入口） */
  thinking?: AiChatThinking;
  /** 联网检索摘要 */
  webSearch?: AiChatWebSearch;
  /** 来源核验胶囊列表 */
  citations?: AiChatCitation[];
  /** 内嵌结构化对比/清单表格 */
  table?: AiChatTable;
  /** 可选交付物摘要卡（如行程清单、方案草稿） */
  attachment?: AiChatAttachment;
  /** 助手消息可选多版本分支内容 */
  variants?: string[];
  /** 可选显式展示的助手/模型署名 */
  model?: string;
  timestamp?: string;
  /** 可选元信息读数 */
  meta?: string;
  /** 是否处于流式输出中 */
  streaming?: boolean;
}

export interface AiChatThreadProps {
  /** 容器视觉变体：标准卡片（card）、无框画布（seamless）或紧凑侧栏（compact） */
  variant?: AiChatThreadVariant;
  /** 是否显示消息时间戳，默认 false（遵循现代 C 端留白节奏） */
  showTimestamps?: boolean;
  /** 受控对话消息流（传入时交由外部驱动，不自动插入内置演示回复） */
  messages?: AiChatMessage[];
  /** 初始对话消息流（非受控模式） */
  initialMessages?: AiChatMessage[];
  /** 底部情境化快捷追问建议词 */
  followUps?: string[];
  /** 是否显示底部追问输入条，默认 true */
  showComposer?: boolean;
  /** 底部输入条占位提示 */
  composerPlaceholder?: string;
  /** 可选在输入框内轻声展示的当前模型标签 */
  modelName?: string;
  /** 可选在输入框内展示的思考深度标签 */
  effortLabel?: string;
  /** 可选上下文窗口占用百分比（0–100） */
  contextUsage?: number;
  /** 是否在右侧边缘显示多轮对话检查点刻度，默认 false */
  showCheckpoints?: boolean;
  /** 可选底部单行提示文案 */
  footerNote?: string;
  /** 复制消息回调 */
  onCopy?: (content: string) => void;
  /** 点赞或点踩反馈回调 */
  onFeedback?: (messageId: string, vote: "up" | "down") => void;
  /** 点击追问建议或提交输入框回调 */
  onFollowUp?: (prompt: string) => void;
  /** 提交追问/发送消息回调（受控与非受控模式均会触发） */
  onSend?: (prompt: string) => void;
  /** 重新生成指定助手消息回调 */
  onRegenerate?: (messageId: string) => void;
  /** 流式态点击停止生成按钮回调 */
  onStop?: () => void;
  /** 自定义类名 */
  className?: string;
}
