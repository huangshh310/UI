/**
 * Calendar 组件的类型定义。
 */
import type { CSSProperties, ReactNode } from "react";

/** 日期区间值 */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export type CalendarVariant = "default" | "elevated" | "ghost";
export type CalendarSize = "sm" | "md" | "lg";
export type CalendarRadius = "md" | "lg" | "full";
export type CalendarAccent = "primary" | "signal";
export type CalendarCaptionLayout = "label" | "dropdown";

/** 组件内部生成的文案；含变量的文案为函数 */
export interface CalendarLabels {
  /** 上个月按钮的可访问名称 */
  previousMonth: string;
  /** 下个月按钮的可访问名称 */
  nextMonth: string;
  /** 年份下拉的可访问名称 */
  selectYear: string;
  /** 月份下拉的可访问名称 */
  selectMonth: string;
  /** 年份下拉的选项文字 */
  yearOption: (year: number) => string;
  /** 周号列表头 */
  weekNumber: string;
  /** 底部快捷栏按钮文字 */
  today: string;
}

/** 传递给 renderDay 的单元格渲染状态 */
export interface CalendarDayRenderState {
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
  outside: boolean;
  disabled: boolean;
  isToday: boolean;
  isHighlighted: boolean;
}

export interface CalendarProps {
  /** 选择模式：单日或区间 */
  mode?: "single" | "range";
  /** 受控单日值 */
  value?: Date | null;
  /** 非受控初始单日值 */
  defaultValue?: Date | null;
  /** 单日选中回调 */
  onValueChange?: (date: Date | null) => void;
  /** 受控区间值 */
  range?: DateRange;
  /** 非受控初始区间值 */
  defaultRange?: DateRange;
  /** 区间变化回调 */
  onRangeChange?: (range: DateRange) => void;
  /** 受控当前展示月份 */
  month?: Date;
  /** 非受控初始展示月份 */
  defaultMonth?: Date;
  /** 月份切换回调 */
  onMonthChange?: (month: Date) => void;
  /** 同时展示的月数 */
  numberOfMonths?: 1 | 2;
  /** 本地化语言标签，默认 zh-CN */
  locale?: string;
  /** 每周起始日：0 为周日，1 为周一 */
  weekStartsOn?: 0 | 1;
  /** 允许选择的最小日期（含当天） */
  minDate?: Date;
  /** 允许选择的最大日期（含当天） */
  maxDate?: Date;
  /** 自定义禁用日期判断 */
  isDateDisabled?: (date: Date) => boolean;
  /** 是否显示前后月份补位日期 */
  showOutsideDays?: boolean;
  /** 日历面板视觉风格 */
  variant?: CalendarVariant;
  /** 日期网格尺寸密度 */
  size?: CalendarSize;
  /** 日期单元格圆角风格 */
  radius?: CalendarRadius;
  /** 选中与区间高亮强调色，默认 primary；signal 使用信号紫强调 */
  accent?: CalendarAccent;
  /** 头部月份标题形态：纯文本或年月下拉直达 */
  captionLayout?: CalendarCaptionLayout;
  /** 下拉模式下的起始年份（默认当前年份 -10） */
  fromYear?: number;
  /** 下拉模式下的结束年份（默认当前年份 +10） */
  toYear?: number;
  /** 是否在左侧展示 ISO 周数列表 */
  showWeekNumbers?: boolean;
  /** 自定义日期单元格内部渲染（例如标价、余位或微标签） */
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  /** 需要打点标注的日程或高亮日期 */
  highlightDates?: Date[];
  /** 是否在底部展示“回到今天”快捷栏 */
  showTodayButton?: boolean;
  /** 自定义底部插槽 */
  footer?: ReactNode;
  /** 整体禁用：日期、翻月与快捷栏均不可操作 */
  disabled?: boolean;
  /** 只读：可翻月浏览，但不改变选中值 */
  readOnly?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<CalendarLabels>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
