/**
 * AiResponse 的公开类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AiResponseVariant = "card" | "ghost" | "glass";

export type AiResponseSize = "sm" | "md";

/** 反馈投票 */
export type AiResponseFeedback = "up" | "down";

export interface AiResponseSource {
  id: string;
  title: string;
  url: string;
  snippet?: string;
}

export interface AiResponseTool {
  id: string;
  name: string;
  status: "running" | "complete" | "error";
  duration?: string;
  detail?: string;
}

/** 组件数据模型：一次 AI 回复的正文、工具调用与参考来源 */
export interface AiResponseData {
  /** 流式或完整 Markdown 回复内容 */
  content: string;
  /** 本次回复用到的工具列表 */
  tools?: AiResponseTool[];
  /** 本次回复引用的参考来源 */
  sources?: AiResponseSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiResponseLabels extends DataStateLabels {
  /** 未提供 model 时的助手名称 */
  assistant: string;
  /** 加载态（尚未产生正文）的状态提示 */
  generating: string;
  /** 流式输出中的状态提示 */
  streaming: string;
  /** 错误态的顶栏状态提示 */
  interrupted: string;
  /** 工具摘要按钮 */
  toolsSummary: (count: number) => string;
  /** 参考来源按钮 */
  sourcesSummary: (count: number) => string;
  /** 复制回复按钮的无障碍名称 */
  copy: string;
  /** 复制代码块按钮的无障碍名称 */
  copyCode: string;
  /** 重新生成按钮的无障碍名称 */
  regenerate: string;
  /** 赞 / 踩按钮的无障碍名称 */
  feedbackUp: string;
  feedbackDown: string;
}

export interface AiResponseBaseProps
  extends Omit<ComponentProps<"article">, "children" | "onCopy">, DataStatusProps {
  /** 正文是否仍在流式输出：显示光标并隐藏操作栏 */
  streaming?: boolean;
  /** 外观变体：card 发丝卡片、ghost 无框流式画布、glass 毛玻璃卡片，默认 card */
  variant?: AiResponseVariant;
  /** 容器内边距密度，默认 md */
  size?: AiResponseSize;
  /** 显示在顶部的模型或助手名称，默认取 labels.assistant */
  model?: string;
  /** 可选模型等宽微徽章（如 "200K" / "深度推理"） */
  modelBadge?: string;
  /** 可选耗时或时间戳（如 "1.4s" / "14:25"） */
  timestamp?: string;
  /** 受控的工具明细展开状态 */
  toolsOpen?: boolean;
  /** 非受控的工具明细初始展开状态，默认 false */
  defaultToolsOpen?: boolean;
  onToolsOpenChange?: (open: boolean) => void;
  /** 受控的参考来源展开状态 */
  sourcesOpen?: boolean;
  /** 非受控的参考来源初始展开状态，默认 false */
  defaultSourcesOpen?: boolean;
  onSourcesOpenChange?: (open: boolean) => void;
  /** 受控的反馈投票 */
  feedback?: AiResponseFeedback | null;
  /** 非受控的初始反馈投票 */
  defaultFeedback?: AiResponseFeedback | null;
  /** 投票变化回调；提供时渲染赞 / 踩按钮 */
  onFeedbackChange?: (feedback: AiResponseFeedback) => void;
  /** 重新生成；提供时渲染重新生成按钮 */
  onRegenerate?: () => void;
  /** 复制正文成功后的回调 */
  onCopy?: (content: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiResponseLabels>;
  /** 自定义子部件组合；留空时渲染标准完整版式 */
  children?: ReactNode;
}

/** 回复数据由使用者提供（data），或经 adapter 从自有消息结构转换 */
export type AiResponseProps<TSource = AiResponseData> = AiResponseBaseProps &
  DataSourceProps<AiResponseData, TSource>;

export interface AiResponseHeaderProps {
  /** 覆盖模型名称 */
  model?: string;
  /** 覆盖模型等宽微徽章 */
  modelBadge?: string;
  /** 覆盖时间戳 */
  timestamp?: string;
  className?: string;
}

export interface AiResponseContentProps {
  className?: string;
}

export interface AiResponseToolsSummaryProps {
  className?: string;
}

export interface AiResponseSourcesProps {
  className?: string;
}

export interface AiResponseActionsProps {
  className?: string;
}
