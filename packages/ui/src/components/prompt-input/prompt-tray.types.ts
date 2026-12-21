/**
 * PromptTray 的公开类型定义。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

/** 托盘附件类型 */
export type PromptTrayFileKind = "file" | "image" | "voice" | "paste";

/** 托盘上的单个附件条目 */
export interface PromptTrayFile {
  id: string;
  name: string;
  size: number;
  kind: PromptTrayFileKind;
  url?: string;
  file?: File;
  text?: string;
  duration?: number;
  loading?: boolean;
}

/** 模型选择器中的模型条目 */
export interface PromptTrayModel {
  id: string;
  name: string;
  short?: string;
  icon?: ReactNode;
  group?: string;
}

/** `+` 菜单中的工作模式条目 */
export interface PromptTrayMode {
  id: string;
  label: string;
  note?: string;
  /** 模式色调（支持 CSS 颜色或 --ui-* Token，如 "var(--ui-trail-strong)"） */
  color?: string;
  placeholder?: string;
  icon?: ReactNode;
}

/** 发送时交付给消费方的完整消息载荷 */
export interface PromptTrayMessage {
  text: string;
  files: readonly PromptTrayFile[];
  mode: string | null;
  model: string;
  web: boolean;
  think: boolean;
}

/** 命令式控制句柄 */
export interface PromptTrayHandle {
  type: (text: string) => void;
  attach: (files: readonly PromptTrayFile[]) => void;
  mode: (id: string | null) => void;
  send: () => void;
  stop: () => void;
  focus: () => void;
}

/** 组件内部全部可见文案（支持国际化覆盖） */
export interface PromptTrayLabels {
  composerLabel: string;
  placeholder: string;
  plusButton: string;
  plusMenuLabel: string;
  searchPlaceholder: string;
  noSearchResults: string;
  filesAction: string;
  filesShortcut: string;
  webSearchLabel: string;
  webSearchOnAria: string;
  extendedThinkingLabel: string;
  extendedThinkingOnAria: string;
  voiceButton: string;
  voiceDiscard: string;
  voiceAttach: string;
  voiceNoteName: string;
  modelPickerAria: (modelName: string) => string;
  modeActiveAria: (modeLabel: string) => string;
  sendButton: string;
  stopButton: string;
  removeFileAria: (fileName: string) => string;
  pastedTextName: (lines: number) => string;
  thinkingText: (modelName: string) => string;
  shelfAriaLabel: string;
}

export interface PromptTrayProps extends Omit<ComponentProps<"div">, "onSubmit"> {
  handleRef?: Ref<PromptTrayHandle | null>;
  models?: readonly PromptTrayModel[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (modelId: string) => void;
  modes?: readonly PromptTrayMode[];
  mode?: string | null;
  defaultMode?: string | null;
  onModeChange?: (modeId: string | null) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: readonly PromptTrayFile[];
  defaultFiles?: readonly PromptTrayFile[];
  onFilesChange?: (files: readonly PromptTrayFile[]) => void;
  web?: boolean;
  defaultWeb?: boolean;
  onWebChange?: (enabled: boolean) => void;
  think?: boolean;
  defaultThink?: boolean;
  onThinkChange?: (enabled: boolean) => void;
  placeholder?: string;
  limit?: number;
  busy?: boolean;
  disabled?: boolean;
  voice?: boolean;
  onSend?: (message: PromptTrayMessage) => void;
  onStop?: () => void;
  onAttach?: (file: PromptTrayFile) => void | Promise<void>;
  labels?: Partial<PromptTrayLabels>;
}
