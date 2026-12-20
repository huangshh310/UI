/**
 * AiChatThread 的类型定义：消息数据模型、反馈、文案、事件与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

/** 对话消息列表数据模型 */
export type AiChatThreadData = AiChatMessage[];

/** 消息反馈：赞同或改进 */
export type AiChatVote = "up" | "down";

/** 每条助手消息的反馈，键为消息 id */
export type AiChatFeedback = Record<string, AiChatVote>;

/** 每条助手消息当前展示的版本下标，键为消息 id */
export type AiChatActiveVariants = Record<string, number>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiChatThreadLabels extends DataStateLabels {
  messages: string;
  placeholder: string;
  send: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  voteUp: string;
  voteDown: string;
  prevVariant: string;
  nextVariant: string;
  variantPosition: (index: number, count: number) => string;
  generating: string;
  processing: string;
  thought: (duration: string) => string;
  sources: (count: number) => string;
  searched: (query: string) => string;
  citations: string;
  openSource: (label: string) => string;
  tableCorner: string;
}

export interface AiChatThreadBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  /** 容器视觉变体：标准卡片（card）、无框画布（seamless）或紧凑侧栏（compact） */
  variant?: AiChatThreadVariant;
  /** 是否显示消息时间戳，默认 false */
  showTimestamps?: boolean;
  /** 底部情境化快捷追问建议词；提供 onSend 或 onFollowUp 时渲染 */
  followUps?: string[];
  /** 是否显示底部追问输入条，默认 true；同时需要提供 onSend */
  showComposer?: boolean;
  /** 可选在输入框内轻声展示的当前模型标签 */
  modelName?: string;
  /** 可选在输入框内展示的思考深度标签 */
  effortLabel?: string;
  /** 是否在右侧边缘显示多轮对话检查点刻度，默认 false */
  showCheckpoints?: boolean;
  /** 可选底部单行提示文案 */
  footerNote?: string;
  /** 受控的消息反馈 */
  feedback?: AiChatFeedback;
  /** 非受控的初始消息反馈 */
  defaultFeedback?: AiChatFeedback;
  /** 反馈集合变化时触发 */
  onFeedbackChange?: (feedback: AiChatFeedback) => void;
  /** 受控的各消息当前版本下标 */
  activeVariants?: AiChatActiveVariants;
  /** 非受控的初始版本下标 */
  defaultActiveVariants?: AiChatActiveVariants;
  /** 切换助手消息版本时触发 */
  onActiveVariantsChange?: (activeVariants: AiChatActiveVariants) => void;
  /** 复制消息回调（组件内部同时写入剪贴板） */
  onCopy?: (content: string) => void;
  /** 点赞或点踩反馈回调 */
  onFeedback?: (messageId: string, vote: AiChatVote) => void;
  /** 点击追问建议回调 */
  onFollowUp?: (prompt: string) => void;
  /** 发送消息回调：提交输入框或点击追问建议时触发；组件不会自行追加消息，由使用者更新 data */
  onSend?: (prompt: string) => void;
  /** 重新生成指定助手消息；提供时渲染重新生成按钮 */
  onRegenerate?: (messageId: string) => void;
  /** 流式态点击停止生成按钮回调；未提供时停止按钮禁用 */
  onStop?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiChatThreadLabels>;
}

export type AiChatThreadProps<TSource = AiChatThreadData> = AiChatThreadBaseProps &
  DataSourceProps<AiChatThreadData, TSource>;
