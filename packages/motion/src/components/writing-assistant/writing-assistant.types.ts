import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type WritingAssistantSurface = "clean" | "classic";

export type WritingAssistantRole = "user" | "assistant";

export interface WritingAssistantMessage {
  id: string;
  role: WritingAssistantRole;
  text: string;
}

export interface WritingAssistantData {
  /** 对话消息列表 */
  messages: readonly WritingAssistantMessage[];
  /** 无消息时展示的快捷建议指令 */
  suggestions?: readonly string[];
}

export interface WritingAssistantLabels extends DataStateLabels {
  name: string;
  greeting: string;
  placeholder: string;
  inputAria: string;
  send: string;
  reset: string;
  startDictate: string;
  stopDictate: string;
  writing: string;
}

export interface WritingAssistantBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  name?: ReactNode;
  tagline?: ReactNode;
  greeting?: ReactNode;
  placeholder?: string;
  /** 是否正在生成回复 */
  writing?: boolean;
  /** 受控的输入框草稿 */
  value?: string;
  /** 非受控的初始输入框草稿 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 受控的语音听写状态 */
  dictating?: boolean;
  /** 非受控的初始语音听写状态 */
  defaultDictating?: boolean;
  /** 提供时渲染语音听写切换按钮 */
  onDictatingChange?: (dictating: boolean) => void;
  /** 提供时允许提交消息或点击建议芯片 */
  onSend?: (message: string) => void;
  /** 提供且存在消息时在头部渲染新建对话按钮 */
  onReset?: () => void;
  labels?: Partial<WritingAssistantLabels>;
  surface?: WritingAssistantSurface;
}

export type WritingAssistantProps<TSource = WritingAssistantData> = WritingAssistantBaseProps &
  DataSourceProps<WritingAssistantData, TSource>;
