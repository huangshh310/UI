/**
 * PasswordInput 的类型定义。
 */
import type { InputProps } from "../input/index.js";

/** 带显隐切换的密码输入框 Props。 */
export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** 输入框上方的可见标签，同时作为可访问名称 */
  label?: string;
  description?: string;
  error?: string;
  /** 受控明文可见状态 */
  revealed?: boolean;
  /** 非受控初始明文可见状态 */
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** 是否显示显隐按钮，默认 true */
  revealable?: boolean;
}
