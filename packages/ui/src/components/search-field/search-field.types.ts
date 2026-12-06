/**
 * SearchField 的类型定义。
 */
import type { InputProps } from "../input/index.js";

/** 带搜索图标与清空按钮的搜索输入框 Props。 */
export interface SearchFieldProps extends Omit<InputProps, "type" | "value" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 是否在有内容时显示清空按钮，默认 true */
  clearable?: boolean;
  onClear?: () => void;
}
