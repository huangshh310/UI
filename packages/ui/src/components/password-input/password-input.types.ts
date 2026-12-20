/**
 * PasswordInput 的类型定义。
 */
import type { InputProps } from "../input/index.js";

/** 组件内部生成的无障碍文案 */
export interface PasswordInputLabels {
  /** 密码隐藏时显隐按钮的无障碍名称 */
  show: string;
  /** 密码可见时显隐按钮的无障碍名称 */
  hide: string;
}

/** 带显隐切换的密码输入框 Props；className 与 style 作用于根节点，其余原生属性透传到 input。 */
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
  /** 覆盖组件内部的无障碍文案 */
  labels?: Partial<PasswordInputLabels>;
}
