/**
 * TokenInput 的公开类型定义：内联原子化上下文标签与富提示词编辑契约。
 */
import type { CSSProperties, ReactNode } from "react";

export type ContextTokenTone = "default" | "signal" | "success" | "warning";

export interface ContextToken {
  id?: string;
  type: string;
  value: string;
  label: string;
  tone?: ContextTokenTone;
  status?: "idle" | "loading" | "done";
}

export type TokenInputSegment = string | ContextToken;

export interface TokenTriggerItem {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  keywords?: string[];
  disabled?: boolean;
}

export interface TokenTriggerSource {
  char: string;
  type: string;
  boundary?: "start" | "line" | "word" | "anywhere";
  items: TokenTriggerItem[];
}

export type TokenDeletionMode = "whole" | "select" | "revert";

/** TokenInput 内部生成的默认文案 */
export interface TokenInputLabels {
  /** 未提供 placeholder 时的占位文案 */
  placeholder: string;
  /** 既无 label 也无 aria-label 时编辑区的无障碍名称 */
  editor: string;
  /** 触发菜单无匹配项时的提示 */
  triggerEmpty: string;
  /** 胶囊删除按钮的无障碍名称 */
  removeToken: (label: string) => string;
}

export interface TokenInputProps {
  /** 受控混合片段数组 */
  value?: TokenInputSegment[];
  /** 非受控初始混合片段数组 */
  defaultValue?: TokenInputSegment[];
  /** 内容变更回调（同时回传结构化数组与纯文本序列化串） */
  onValueChange?: (value: TokenInputSegment[], serialized: string) => void;
  /** 快捷键或提交回调 */
  onSubmit?: (value: TokenInputSegment[], serialized: string) => void;
  /** 可选内联触发源（如键入 @ 插入文件胶囊、键入 / 插入指令胶囊） */
  triggers?: TokenTriggerSource[];
  /** 退格键遇到胶囊时的行为：整块删除、先选中再删或还原为纯文本 */
  tokenDeletion?: TokenDeletionMode;
  /** 提交快捷键：enter 单回车提交或 mod+enter 组合键提交 */
  submitShortcut?: "enter" | "mod+enter";
  /** 编辑区占位文案，优先于 labels.placeholder */
  placeholder?: string;
  /** 可见字段标签，同时作为编辑区的无障碍名称 */
  label?: string;
  /** 字段下方的辅助说明 */
  hint?: string;
  /** 错误提示；提供时编辑区标记 aria-invalid 并以 role="alert" 播报 */
  error?: string;
  /** 无可见 label 时编辑区的无障碍名称 */
  "aria-label"?: string;
  /** 表单字段名 */
  name?: string;
  /** 是否必填（标记 aria-required） */
  required?: boolean;
  /** 禁用编辑 */
  disabled?: boolean;
  /** 只读：可聚焦与选择，不可修改 */
  readOnly?: boolean;
  /** 是否在胶囊右侧展示删除按钮，默认 true */
  removable?: boolean;
  variant?: "default" | "subtle";
  /** 底部工具栏插槽 */
  footer?: ReactNode;
  /** 覆盖内部默认文案 */
  labels?: Partial<TokenInputLabels>;
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
