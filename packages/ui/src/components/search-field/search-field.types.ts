/**
 * SearchField 的类型定义。
 */
import type { InputProps } from "../input/index.js";

/** SearchField 内部生成的文案 */
export interface SearchFieldLabels {
  /** 清空按钮的无障碍名称 */
  clear: string;
}

/** 带搜索图标与清空按钮的搜索输入框 Props。 */
export interface SearchFieldProps extends Omit<InputProps, "type" | "value" | "defaultValue"> {
  /** 受控搜索词 */
  value?: string;
  /** 非受控初始搜索词 */
  defaultValue?: string;
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  /** 输入框下方的说明文字 */
  description?: string;
  /** 错误提示，存在时输入框标记 aria-invalid */
  error?: string;
  /** 是否在有内容时显示清空按钮，默认 true */
  clearable?: boolean;
  /** 点击清空按钮后的回调（值已重置为空字符串） */
  onClear?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SearchFieldLabels>;
}
