/**
 * DatePicker 组件的类型定义。
 */
import type { CSSProperties } from "react";
import type {
  CalendarAccent,
  CalendarCaptionLayout,
  CalendarRadius,
  DateRange,
} from "../calendar/index.js";

/** 快捷日期预设 */
export interface DatePickerPreset {
  label: string;
  value?: Date;
  range?: DateRange;
}

/** 组件内部生成的文案 */
export interface DatePickerLabels {
  /** 单日模式未传 placeholder 时的占位文案 */
  placeholder: string;
  /** 区间模式未传 placeholder 时的占位文案 */
  rangePlaceholder: string;
  /** 清空按钮的无障碍名称 */
  clear: string;
}

export type DatePickerVariant = "default" | "filled" | "elevated";
export type DatePickerSize = "sm" | "md" | "lg";
export type DatePickerRadius = "md" | "lg" | "pill";

export interface DatePickerProps {
  /** 选择模式：单日或区间 */
  mode?: "single" | "range";
  /** 受控单日值 */
  value?: Date | null;
  /** 非受控初始单日值 */
  defaultValue?: Date | null;
  /** 单日变更回调 */
  onValueChange?: (date: Date | null) => void;
  /** 受控区间值 */
  range?: DateRange;
  /** 非受控初始区间值 */
  defaultRange?: DateRange;
  /** 区间变更回调 */
  onRangeChange?: (range: DateRange) => void;
  /** 受控的浮层打开状态 */
  open?: boolean;
  /** 非受控的浮层初始打开状态 */
  defaultOpen?: boolean;
  /** 浮层打开状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 左侧快捷日期预设 */
  presets?: DatePickerPreset[];
  /** 日历面板月数（区间模式默认 2，单日模式默认 1） */
  numberOfMonths?: 1 | 2;
  /** 字段标签 */
  label?: string;
  /** 辅助提示说明 */
  hint?: string;
  /** 校验错误提示（非空时自动切换无效态与 aria-invalid） */
  error?: string;
  /** 占位文案；默认取 labels.placeholder / labels.rangePlaceholder */
  placeholder?: string;
  /** 本地化语言标签，用于日历面板与默认日期格式 */
  locale?: string;
  /** 覆盖触发器内的日期格式化 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DatePickerLabels>;
  /** 每周起始日：0 为周日，1 为周一 */
  weekStartsOn?: 0 | 1;
  /** 触发器视觉风格 */
  variant?: DatePickerVariant;
  /** 触发器高度与字号 */
  size?: DatePickerSize;
  /** 触发器圆角风格 */
  radius?: DatePickerRadius;
  /** 弹层水平对齐方式 */
  align?: "start" | "center" | "end";
  /** 弹层日历内是否展示“回到今天”快捷按钮 */
  showTodayButton?: boolean;
  /** 弹层日历单元格圆角风格 */
  calendarRadius?: CalendarRadius;
  /** 弹层日历选中强调色 */
  accent?: CalendarAccent;
  /** 弹层日历头部形态：纯文本或年月下拉直达 */
  captionLayout?: CalendarCaptionLayout;
  /** 年月下拉起始年份 */
  fromYear?: number;
  /** 年月下拉结束年份 */
  toYear?: number;
  /** 弹层日历是否展示 ISO 周号列 */
  showWeekNumbers?: boolean;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  /** 有值时是否显示一键清空按钮 */
  clearable?: boolean;
  /** 表单提交字段名；提供后渲染隐藏输入同步 ISO 日期值 */
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
