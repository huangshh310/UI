/**
 * TimePicker 的类型定义：受控值模型、约束与触发器外观。
 */
import type { CSSProperties } from "react";
import type { TimeGranularity } from "./time-utils.js";

export type TimePickerVariant = "default" | "filled" | "elevated";
export type TimePickerSize = "sm" | "md" | "lg";
export type TimePickerRadius = "md" | "lg" | "pill";

/** 组件内部生成的界面文案 */
export interface TimePickerLabels {
  /** 默认占位文字与默认无障碍名称 */
  placeholder: string;
  /** 浮层底栏「现在」按钮 */
  now: string;
  /** 浮层底栏「完成」按钮 */
  done: string;
  /** 清空按钮无障碍名称 */
  clear: string;
  /** 输入无法解析时的错误提示 */
  invalidFormat: string;
  /** 输入超出 min/max 或落在禁用时段时的错误提示 */
  outOfRange: string;
  /** 小时列无障碍名称 */
  hour: string;
  /** 分钟列无障碍名称 */
  minute: string;
  /** 秒列无障碍名称 */
  second: string;
  /** 上下午列无障碍名称 */
  meridiem: string;
  /** 上午选项 */
  am: string;
  /** 下午选项 */
  pm: string;
}

export interface TimePickerProps {
  /** 受控值："HH:mm" / "HH:mm:ss"（24h 存储）或 null */
  value?: string | null;
  /** 非受控初始值 */
  defaultValue?: string | null;
  /** 值变更回调 */
  onValueChange?: (value: string | null) => void;
  /** 受控浮层打开状态 */
  open?: boolean;
  /** 非受控初始浮层打开状态 */
  defaultOpen?: boolean;
  /** 浮层打开状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 精度：分钟或秒 */
  granularity?: TimeGranularity;
  /** 显示制式：12 或 24 小时；存储恒为 24h */
  hourCycle?: 12 | 24;
  /** 分钟步长，吸附与滚动列均按此分档 */
  step?: number;
  /** 最早可选时间（"HH:mm" 或 "HH:mm:ss"） */
  min?: string;
  /** 最晚可选时间 */
  max?: string;
  /** 自定义不可用时段谓词，接收序列化时间串 */
  isTimeUnavailable?: (time: string) => boolean;
  /** 本地化语言标签；缺省时使用运行环境语言 */
  locale?: string;
  /** 覆盖输入框中时间值的展示格式，接收 "HH:mm" / "HH:mm:ss" */
  formatValue?: (value: string) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TimePickerLabels>;
  /** 有值时是否显示清空按钮 */
  clearable?: boolean;
  /** 浮层底部是否显示「现在」快捷键 */
  showNow?: boolean;
  /** 字段标签 */
  label?: string;
  /** 辅助提示说明 */
  hint?: string;
  /** 校验错误提示（非空时切换无效态与 aria-invalid） */
  error?: string;
  /** 占位文案，默认 labels.placeholder */
  placeholder?: string;
  /** 触发器视觉风格 */
  variant?: TimePickerVariant;
  /** 触发器高度与字号 */
  size?: TimePickerSize;
  /** 触发器圆角风格 */
  radius?: TimePickerRadius;
  /** 弹层水平对齐方式 */
  align?: "start" | "center" | "end";
  /** 表单提交字段名；提供后渲染隐藏 input 同步值 */
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
