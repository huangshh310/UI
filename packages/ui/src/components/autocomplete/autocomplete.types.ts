/** Autocomplete 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

/** 一条建议项：value 为稳定标识，label 为回填到输入框的文本 */
export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

/** 组件内部生成的文案 */
export interface AutocompleteLabels {
  /** 没有匹配建议时的提示 */
  empty: string;
  /** 清除按钮的可访问名称 */
  clear: string;
}

export interface AutocompleteProps {
  /** 建议项列表，由使用者提供 */
  options: AutocompleteOption[];
  label?: ReactNode;
  placeholder?: string;
  /** 受控的输入文本 */
  value?: string;
  /** 非受控的初始输入文本 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 受控的建议面板展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  mode?: "list" | "both" | "inline" | "none";
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<AutocompleteLabels>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
