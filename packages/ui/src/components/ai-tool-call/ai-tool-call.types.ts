/**
 * AiToolCall 的公开类型：工具调用卡片的状态、变体、文案与 Props。
 */
import type { ComponentProps } from "react";

export type AiToolCallStatus = "running" | "completed" | "error" | "pending";
export type AiToolCallVariant = "card" | "compact" | "obsidian";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiToolCallLabels {
  /** 各执行状态的读屏文案 */
  running: string;
  completed: string;
  error: string;
  pending: string;
  /** 入参载荷标题 */
  input: string;
  /** 返回载荷标题 */
  output: string;
  copy: string;
  copied: string;
  /** 复制按钮的无障碍名称，参数为载荷标题 */
  copyPayload: (label: string) => string;
  /** 已复制时复制按钮的无障碍名称 */
  copiedPayload: (label: string) => string;
  /** 失败态重试按钮 */
  retry: string;
}

export interface AiToolCallProps extends Omit<ComponentProps<"div">, "children"> {
  /** 工具名称（如 search_registry / run_e2e） */
  toolName: string;
  /** 执行状态 */
  status?: AiToolCallStatus;
  /** 容器视觉变体：标准卡片（card）、紧凑行内（compact）或曜石暗色（obsidian） */
  variant?: AiToolCallVariant;
  /** 工具提供方或 MCP 服务标识 */
  provider?: string;
  /** 执行耗时 */
  durationLabel?: string;
  /** 可选载荷大小或 Token 读数 */
  tokensLabel?: string;
  /** 简短结果摘要 */
  summary?: string;
  /** 请求入参 JSON 文本 */
  inputJson?: string;
  /** 返回结果 JSON 文本 */
  outputJson?: string;
  /** 受控展开状态 */
  expanded?: boolean;
  /** 初始是否展开载荷明细 */
  defaultExpanded?: boolean;
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 失败态重试回调；未提供时不渲染重试按钮 */
  onRetry?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiToolCallLabels>;
}
