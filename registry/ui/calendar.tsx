// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Calendar：支持单日/区间选择、悬停区间预览、双月并排、年月下拉直达、周号列、自定义单元格与方向键导航。
 * 交互与日期计算均由原生 grid ARIA 语义与 Intl.DateTimeFormat 实现，零额外外部日期库依赖。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const DEFAULT_CALENDAR_LABELS: CalendarLabels = {
  previousMonth: "上个月",
  nextMonth: "下个月",
  selectYear: "选择年份",
  selectMonth: "选择月份",
  yearOption: (year) => `${year}年`,
  weekNumber: "周",
  today: "回到今天",
};

export const calendarRootVariants = cva("w-fit font-sans text-card-foreground select-none", {
  variants: {
    variant: {
      default:
        "rounded-2xl border border-solid border-border/85 bg-card shadow-[0_2px_10px_-3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]",
      elevated:
        "rounded-2xl border border-solid border-border/80 bg-card shadow-[0_10px_30px_-8px_rgba(0,0,0,0.1),0_2px_6px_-1px_rgba(0,0,0,0.04)] dark:border-white/12",
      ghost: "border-0 bg-transparent shadow-none",
    },
    size: {
      sm: "p-3",
      md: "p-3.5",
      lg: "p-4",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

export const calendarTableVariants = cva("border-collapse", {
  variants: {
    size: {
      sm: "w-[224px]",
      md: "w-[252px]",
      lg: "w-[280px]",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const calendarRowVariants = cva("", {
  variants: {
    size: {
      sm: "h-8",
      md: "h-9",
      lg: "h-10",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const calendarWeekdayVariants = cva(
  "p-0 text-center text-[11px] font-medium text-muted-foreground",
  {
    variants: {
      size: {
        sm: "size-8",
        md: "size-9",
        lg: "size-10",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const calendarDayVariants = cva(
  "relative m-0 box-border inline-flex cursor-pointer appearance-none items-center justify-center border border-solid border-transparent bg-transparent font-sans font-normal text-foreground tabular-nums select-none transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:z-10 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35",
  {
    variants: {
      size: {
        sm: "size-8 text-xs",
        md: "size-9 text-[13px]",
        lg: "size-10 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      size: "md",
      radius: "md",
    },
  },
);

export const calendarNavButtonVariants = cva(
  "inline-flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-[background-color,color,border-color,transform] duration-(--ui-duration-fast) hover:border-border/75 hover:bg-accent/70 hover:text-foreground active:scale-95 outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring dark:hover:border-white/12",
);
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
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

const addMonths = (date: Date, delta: number) =>
  new Date(date.getFullYear(), date.getMonth() + delta, 1);

const addDays = (date: Date, delta: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);

const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  Boolean(
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate(),
  );

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const isDateBlocked = (
  date: Date,
  minDate?: Date,
  maxDate?: Date,
  isDateDisabled?: (d: Date) => boolean,
) => {
  const day = startOfDay(date).getTime();
  if (minDate && day < startOfDay(minDate).getTime()) return true;
  if (maxDate && day > startOfDay(maxDate).getTime()) return true;
  return Boolean(isDateDisabled?.(date));
};

/** 生成指定月份的 6 周（42 天）网格，按行分组 */
const buildMonthWeeks = (month: Date, weekStartsOn: 0 | 1): Date[][] => {
  const first = startOfMonth(month);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const cursor = addDays(first, -offset);
  return Array.from({ length: 6 }, (_week, week) =>
    Array.from({ length: 7 }, (_day, day) => addDays(cursor, week * 7 + day)),
  );
};

/** 生成本地化星期标题列表 */
const getWeekdayLabels = (locale: string, weekStartsOn: 0 | 1): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  // 2026-02-01 是周日，适合作为周序列锚点
  const sunday = new Date(2026, 1, 1);
  return Array.from({ length: 7 }, (_, index) =>
    formatter.format(addDays(sunday, (weekStartsOn + index) % 7)),
  );
};

const formatMonthTitle = (month: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(month);

/** 生成 12 个本地化月份标签，供下拉快捷选择 */
const getMonthLabels = (locale: string): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { month: "short" });
  return Array.from({ length: 12 }, (_, month) => formatter.format(new Date(2026, month, 1)));
};

/** 计算 ISO-8601 周序号（1-53） */
const getISOWeekNumber = (date: Date): number => {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
};

const formatDayLabel = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(date);

/** 区间选择状态转移：首点设起点，次点自动规范起止顺序，三点重新开始 */
const applyRangePick = (current: DateRange, clicked: Date): DateRange => {
  const day = startOfDay(clicked);
  if (!current.start || current.end) return { start: day, end: null };
  const startTime = startOfDay(current.start).getTime();
  return day.getTime() < startTime
    ? { start: day, end: startOfDay(current.start) }
    : { start: startOfDay(current.start), end: day };
};

const isBetweenRange = (date: Date, range: DateRange) => {
  if (!range.start || !range.end) return false;
  const time = startOfDay(date).getTime();
  return time > startOfDay(range.start).getTime() && time < startOfDay(range.end).getTime();
};

/** 寻找某个月份中首个未禁用的日期，供翻月时同步 roving tabindex 防止焦点死锁 */
const findFirstEnabledDayOfMonth = (
  month: Date,
  minDate?: Date,
  maxDate?: Date,
  isDateDisabled?: (d: Date) => boolean,
): Date => {
  const first = startOfMonth(month);
  for (let offset = 0; offset < 31; offset += 1) {
    const candidate = addDays(first, offset);
    if (!isSameMonth(candidate, first)) break;
    if (!isDateBlocked(candidate, minDate, maxDate, isDateDisabled)) return candidate;
  }
  return first;
};

/** 在方向键导航遇到禁用日期时沿方向跳过最多 31 步 */
const resolveNavigableDate = (
  origin: Date,
  target: Date,
  minDate?: Date,
  maxDate?: Date,
  isDateDisabled?: (d: Date) => boolean,
): Date | null => {
  if (!isDateBlocked(target, minDate, maxDate, isDateDisabled)) return startOfDay(target);
  const delta = target.getTime() >= origin.getTime() ? 1 : -1;
  let cursor = startOfDay(target);
  for (let i = 0; i < 31; i += 1) {
    cursor = addDays(cursor, delta);
    if (!isDateBlocked(cursor, minDate, maxDate, isDateDisabled)) return cursor;
  }
  return null;
};
const SELECTED_BY_ACCENT: Record<CalendarAccent, string> = {
  primary: "bg-primary font-medium text-primary-foreground hover:bg-primary/90",
  signal:
    "bg-signal font-medium text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] hover:bg-signal/92",
};

const BAND_BY_ACCENT: Record<CalendarAccent, string> = {
  primary: "bg-secondary/85 dark:bg-white/8",
  signal: "bg-signal/12 dark:bg-signal/22",
};

const BAND_START_RADIUS: Record<CalendarRadius, string> = {
  md: "rounded-l-lg",
  lg: "rounded-l-xl",
  full: "rounded-l-full",
};

const BAND_END_RADIUS: Record<CalendarRadius, string> = {
  md: "rounded-r-lg",
  lg: "rounded-r-xl",
  full: "rounded-r-full",
};

interface CalendarDayState {
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
}

const computeCalendarDayState = (
  date: Date,
  mode: "single" | "range",
  selectedDate: Date | null,
  activeRange: DateRange,
): CalendarDayState => {
  if (mode === "single") {
    return {
      selected: isSameDay(date, selectedDate),
      rangeStart: false,
      rangeEnd: false,
      inRange: false,
    };
  }
  const rangeStart = isSameDay(date, activeRange.start);
  const rangeEnd = isSameDay(date, activeRange.end);
  return {
    selected: rangeStart || rangeEnd,
    rangeStart,
    rangeEnd,
    inRange: isBetweenRange(date, activeRange),
  };
};

const cellBandClass = (
  state: CalendarDayState,
  hasRangeSpan: boolean,
  radius: CalendarRadius,
  accent: CalendarAccent,
) => {
  const band = BAND_BY_ACCENT[accent];
  return cn(
    "p-0 text-center",
    state.inRange && cn(band, "first:rounded-l-lg last:rounded-r-lg"),
    hasRangeSpan && state.rangeStart && cn(band, BAND_START_RADIUS[radius]),
    hasRangeSpan && state.rangeEnd && cn(band, BAND_END_RADIUS[radius]),
  );
};

const dayButtonClass = (
  outside: boolean,
  state: CalendarDayState,
  size: CalendarSize,
  radius: CalendarRadius,
  accent: CalendarAccent,
  hasCustomRender: boolean,
) =>
  cn(
    calendarDayVariants({ size, radius }),
    hasCustomRender && "h-auto min-h-11 w-10 flex-col gap-0.5 py-1 leading-tight",
    outside && !state.selected && "text-muted-foreground",
    state.inRange && "rounded-none hover:bg-accent",
    state.selected && SELECTED_BY_ACCENT[accent],
  );

interface CalendarDayCellProps {
  day: Date;
  outside: boolean;
  disabled: boolean;
  isToday: boolean;
  isHighlighted: boolean;
  isFocused: boolean;
  size: CalendarSize;
  radius: CalendarRadius;
  accent: CalendarAccent;
  state: CalendarDayState;
  hasRangeSpan: boolean;
  locale: string;
  showOutsideDays: boolean;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  onSelect: (date: Date) => void;
  onHoverDate?: (date: Date | null) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void;
}

const DayIndicatorDot = ({
  selected,
  accent,
  isToday,
}: {
  selected: boolean;
  accent: CalendarAccent;
  isToday: boolean;
}) => {
  const color = selected
    ? accent === "signal"
      ? "bg-signal-foreground"
      : "bg-primary-foreground"
    : isToday
      ? accent === "signal"
        ? "bg-signal"
        : "bg-primary"
      : "bg-foreground/45";
  return <span aria-hidden="true" className={cn("absolute bottom-1 size-1 rounded-full", color)} />;
};

const DayCellBody = ({
  day,
  locale,
  renderDay,
  renderState,
  showDot,
  accent,
}: {
  day: Date;
  locale: string;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  renderState: CalendarDayRenderState;
  showDot: boolean;
  accent: CalendarAccent;
}) => (
  <>
    {renderDay ? (
      <>
        <span className="sr-only">{formatDayLabel(day, locale)} </span>
        {renderDay(day, renderState)}
      </>
    ) : (
      <span>{day.getDate()}</span>
    )}
    {showDot && (
      <DayIndicatorDot
        selected={renderState.selected}
        accent={accent}
        isToday={renderState.isToday}
      />
    )}
  </>
);

const CalendarDayCell = (props: CalendarDayCellProps) => {
  const { day, outside, disabled, isToday, isHighlighted, isFocused, state, renderDay } = props;
  if (outside && !props.showOutsideDays) {
    return <td aria-hidden="true" className="p-0" />;
  }

  const renderState: CalendarDayRenderState = {
    ...state,
    outside,
    disabled,
    isToday,
    isHighlighted,
  };

  return (
    <td className={cellBandClass(state, props.hasRangeSpan, props.radius, props.accent)}>
      <button
        type="button"
        data-day={dateKey(day)}
        tabIndex={isFocused ? 0 : -1}
        disabled={disabled}
        aria-label={renderDay ? undefined : formatDayLabel(day, props.locale)}
        aria-pressed={state.selected}
        aria-current={isToday ? "date" : undefined}
        onClick={() => props.onSelect(day)}
        onMouseEnter={() => props.onHoverDate?.(day)}
        onMouseLeave={() => props.onHoverDate?.(null)}
        onKeyDown={(event) => props.onKeyDown(event, day)}
        className={dayButtonClass(
          outside,
          state,
          props.size,
          props.radius,
          props.accent,
          Boolean(renderDay),
        )}
      >
        <DayCellBody
          day={day}
          locale={props.locale}
          renderDay={renderDay}
          renderState={renderState}
          showDot={!renderDay && (isToday || isHighlighted)}
          accent={props.accent}
        />
      </button>
    </td>
  );
};
interface CalendarGridProps {
  month: Date;
  weekdays: string[];
  locale: string;
  weekStartsOn: 0 | 1;
  mode: "single" | "range";
  size: CalendarSize;
  radius: CalendarRadius;
  accent: CalendarAccent;
  selectedDate: Date | null;
  selectedRange: DateRange;
  previewRange: DateRange;
  focusedDate: Date;
  today: Date | null;
  highlightKeys: Set<string>;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  showOutsideDays: boolean;
  showWeekNumbers: boolean;
  /** 整体禁用：全部日期不可点击 */
  disabled: boolean;
  /** 只读：网格标记 aria-readonly */
  readOnly: boolean;
  weekNumberLabel: string;
  renderDay?: (day: Date, state: CalendarDayRenderState) => ReactNode;
  onSelect: (date: Date) => void;
  onHoverDate?: (date: Date | null) => void;
  onFocusDate: (date: Date) => void;
  gridLabel: string;
}

const resolveKeyMove = (date: Date, key: string, weekStartsOn: 0 | 1): Date | null => {
  const moves: Record<string, () => Date> = {
    ArrowLeft: () => addDays(date, -1),
    ArrowRight: () => addDays(date, 1),
    ArrowUp: () => addDays(date, -7),
    ArrowDown: () => addDays(date, 7),
    PageUp: () => addMonths(date, -1),
    PageDown: () => addMonths(date, 1),
    Home: () => addDays(date, -((date.getDay() - weekStartsOn + 7) % 7)),
    End: () => addDays(date, 6 - ((date.getDay() - weekStartsOn + 7) % 7)),
  };
  return moves[key]?.() ?? null;
};

const WeekdayHeader = ({
  weekdays,
  size,
  showWeekNumbers,
  weekNumberLabel,
}: {
  weekdays: string[];
  size: CalendarSize;
  showWeekNumbers: boolean;
  weekNumberLabel: string;
}) => (
  <thead>
    <tr>
      {showWeekNumbers && (
        <th scope="col" className={cn(calendarWeekdayVariants({ size }), "w-7 pr-1")}>
          {weekNumberLabel}
        </th>
      )}
      {weekdays.map((dayName, idx) => (
        <th key={`${dayName}-${idx}`} scope="col" className={calendarWeekdayVariants({ size })}>
          {dayName}
        </th>
      ))}
    </tr>
  </thead>
);

const renderWeekDay = (
  day: Date,
  props: CalendarGridProps,
  activeRange: DateRange,
  hasRangeSpan: boolean,
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void,
) => {
  const outside = !isSameMonth(day, props.month);
  const key = dateKey(day);
  return (
    <CalendarDayCell
      key={key}
      day={day}
      outside={outside}
      disabled={
        props.disabled || isDateBlocked(day, props.minDate, props.maxDate, props.isDateDisabled)
      }
      isToday={isSameDay(day, props.today)}
      isHighlighted={props.highlightKeys.has(key)}
      isFocused={isSameDay(day, props.focusedDate) && !outside}
      size={props.size}
      radius={props.radius}
      accent={props.accent}
      state={computeCalendarDayState(day, props.mode, props.selectedDate, activeRange)}
      hasRangeSpan={hasRangeSpan}
      locale={props.locale}
      showOutsideDays={props.showOutsideDays}
      renderDay={props.renderDay}
      onSelect={props.onSelect}
      onHoverDate={props.onHoverDate}
      onKeyDown={onKeyDown}
    />
  );
};

const CalendarWeekRow = ({
  week,
  props,
  activeRange,
  hasRangeSpan,
  onKeyDown,
}: {
  week: Date[];
  props: CalendarGridProps;
  activeRange: DateRange;
  hasRangeSpan: boolean;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: Date) => void;
}) => {
  const anchorDay = week[3] ?? week[0] ?? props.month;
  return (
    <tr className={calendarRowVariants({ size: props.size })}>
      {props.showWeekNumbers && (
        <th
          scope="row"
          className="w-7 p-0 pr-1 text-center font-mono text-[11px] font-normal text-muted-foreground tabular-nums"
        >
          {getISOWeekNumber(anchorDay)}
        </th>
      )}
      {week.map((day) => renderWeekDay(day, props, activeRange, hasRangeSpan, onKeyDown))}
    </tr>
  );
};

const CalendarGrid = (props: CalendarGridProps) => {
  const weeks = buildMonthWeeks(props.month, props.weekStartsOn);
  const activeRange = props.previewRange.start ? props.previewRange : props.selectedRange;
  const hasRangeSpan = Boolean(
    activeRange.start && activeRange.end && !isSameDay(activeRange.start, activeRange.end),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, date: Date) => {
    const rawNext = resolveKeyMove(date, event.key, props.weekStartsOn);
    if (!rawNext) return;
    event.preventDefault();
    const next = resolveNavigableDate(
      date,
      rawNext,
      props.minDate,
      props.maxDate,
      props.isDateDisabled,
    );
    if (next) props.onFocusDate(next);
  };

  return (
    <table
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
      role="grid"
      aria-label={props.gridLabel}
      aria-readonly={props.readOnly || undefined}
      className={cn(
        calendarTableVariants({ size: props.size }),
        (props.showWeekNumbers || props.renderDay) && "w-auto",
      )}
    >
      <WeekdayHeader
        weekdays={props.weekdays}
        size={props.size}
        showWeekNumbers={props.showWeekNumbers}
        weekNumberLabel={props.weekNumberLabel}
      />
      <tbody>
        {weeks.map((week, rowIndex) => (
          <CalendarWeekRow
            key={rowIndex}
            week={week}
            props={props}
            activeRange={activeRange}
            hasRangeSpan={hasRangeSpan}
            onKeyDown={handleKeyDown}
          />
        ))}
      </tbody>
    </table>
  );
};
const CAPTION_PILL_CLASS =
  "relative inline-flex h-7 items-center gap-1 rounded-lg border border-solid border-border/80 bg-card px-2 font-sans text-xs font-medium text-foreground tabular-nums transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-within:border-ring focus-within:ring-1 focus-within:ring-ring";

interface CalendarHeaderProps {
  months: Date[];
  locale: string;
  captionLayout: CalendarCaptionLayout;
  fromYear?: number;
  toYear?: number;
  minDate?: Date;
  maxDate?: Date;
  labels: CalendarLabels;
  disabled: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectMonth: (month: Date) => void;
}

const CaptionSelect = ({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  options: { value: number; text: string }[];
  disabled: boolean;
  onChange: (value: number) => void;
}) => {
  const activeText = options.find((opt) => opt.value === value)?.text ?? String(value);
  return (
    <div className={CAPTION_PILL_CLASS}>
      <span aria-hidden="true">{activeText}</span>
      <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.text}
          </option>
        ))}
      </select>
    </div>
  );
};

const DropdownCaption = ({
  month,
  locale,
  fromYear,
  toYear,
  labels,
  disabled,
  onSelectMonth,
}: {
  month: Date;
  locale: string;
  fromYear: number;
  toYear: number;
  labels: CalendarLabels;
  disabled: boolean;
  onSelectMonth: (next: Date) => void;
}) => {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const minY = Math.min(fromYear, year);
  const maxY = Math.max(toYear, year);
  const yearOptions = Array.from({ length: maxY - minY + 1 }, (_, i) => ({
    value: minY + i,
    text: labels.yearOption(minY + i),
  }));
  const monthOptions = getMonthLabels(locale).map((text, value) => ({ value, text }));

  return (
    <div className="flex flex-1 items-center justify-center gap-1.5">
      <CaptionSelect
        label={labels.selectYear}
        value={year}
        options={yearOptions}
        disabled={disabled}
        onChange={(nextYear) => onSelectMonth(new Date(nextYear, monthIndex, 1))}
      />
      <CaptionSelect
        label={labels.selectMonth}
        value={monthIndex}
        options={monthOptions}
        disabled={disabled}
        onChange={(nextMonth) => onSelectMonth(new Date(year, nextMonth, 1))}
      />
    </div>
  );
};

const resolveYearBounds = (props: CalendarHeaderProps, fallbackYear: number) => ({
  fromYear: props.fromYear ?? props.minDate?.getFullYear() ?? fallbackYear - 10,
  toYear: props.toYear ?? props.maxDate?.getFullYear() ?? fallbackYear + 10,
});

const CalendarHeader = (props: CalendarHeaderProps) => {
  const firstMonth = props.months[0];
  const bounds = resolveYearBounds(props, firstMonth ? firstMonth.getFullYear() : 2026);
  const useDropdown =
    props.captionLayout === "dropdown" && Boolean(firstMonth) && props.months.length === 1;

  return (
    <div className="mb-2 flex h-8 items-center justify-between gap-2">
      <button
        type="button"
        aria-label={props.labels.previousMonth}
        disabled={props.disabled}
        onClick={props.onPrev}
        className={calendarNavButtonVariants()}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      {useDropdown && firstMonth ? (
        <DropdownCaption
          month={firstMonth}
          locale={props.locale}
          fromYear={bounds.fromYear}
          toYear={bounds.toYear}
          labels={props.labels}
          disabled={props.disabled}
          onSelectMonth={props.onSelectMonth}
        />
      ) : (
        <div className="flex flex-1 items-center justify-around gap-4 text-[13px] font-semibold tracking-tight text-foreground tabular-nums">
          {props.months.map((m) => (
            <span key={dateKey(m)}>{formatMonthTitle(m, props.locale)}</span>
          ))}
        </div>
      )}
      <button
        type="button"
        aria-label={props.labels.nextMonth}
        disabled={props.disabled}
        onClick={props.onNext}
        className={calendarNavButtonVariants()}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
};
const EMPTY_RANGE: DateRange = { start: null, end: null };

const initialDate = (props: CalendarProps, today: Date) =>
  props.value ??
  props.defaultValue ??
  props.range?.start ??
  props.defaultRange?.start ??
  props.month ??
  props.defaultMonth ??
  today;

const subscribeNoop = () => () => {};
const getClientTodayMs = () => startOfDay(new Date()).getTime();
const getServerTodayMs = () => null;

const useClientToday = () => {
  const ms = useSyncExternalStore(subscribeNoop, getClientTodayMs, getServerTodayMs);
  return useMemo(() => (ms === null ? null : new Date(ms)), [ms]);
};

const useCalendarDates = (props: CalendarProps) => {
  const today = useClientToday();
  const [innerValue, setInnerValue] = useState<Date | null>(props.defaultValue ?? null);
  const [innerRange, setInnerRange] = useState<DateRange>(props.defaultRange ?? EMPTY_RANGE);
  const [innerMonth, setInnerMonth] = useState<Date>(() =>
    startOfMonth(props.month ?? props.defaultMonth ?? initialDate(props, startOfDay(new Date()))),
  );
  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    initialDate(props, startOfDay(new Date())),
  );
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ key: string; seq: number } | null>(null);
  return {
    today,
    innerValue,
    setInnerValue,
    innerRange,
    setInnerRange,
    innerMonth,
    setInnerMonth,
    focusedDate,
    setFocusedDate,
    hoveredDate,
    setHoveredDate,
    focusRequest,
    setFocusRequest,
  };
};

const useCalendarState = (props: CalendarProps) => {
  const d = useCalendarDates(props);
  const selectedDate = props.value !== undefined ? props.value : d.innerValue;
  const selectedRange = props.range !== undefined ? props.range : d.innerRange;
  const viewMonth = props.month ? startOfMonth(props.month) : d.innerMonth;

  const setMonth = (next: Date, syncFocus = true) => {
    const normalized = startOfMonth(next);
    if (!props.month) d.setInnerMonth(normalized);
    if (syncFocus) {
      d.setFocusedDate(
        findFirstEnabledDayOfMonth(normalized, props.minDate, props.maxDate, props.isDateDisabled),
      );
    }
    props.onMonthChange?.(normalized);
  };
  const selectDate = (date: Date) => {
    const day = startOfDay(date);
    d.setFocusedDate(day);
    d.setHoveredDate(null);
    if (props.disabled || props.readOnly) return;
    if (props.mode === "range") {
      const nextRange = applyRangePick(selectedRange, day);
      if (props.range === undefined) d.setInnerRange(nextRange);
      props.onRangeChange?.(nextRange);
      return;
    }
    if (props.value === undefined) d.setInnerValue(day);
    props.onValueChange?.(day);
  };
  const focusDate = (next: Date, visibleMonths: Date[]) => {
    d.setFocusedDate(next);
    d.setFocusRequest((prev) => ({ key: dateKey(next), seq: (prev?.seq ?? 0) + 1 }));
    if (!visibleMonths.some((m) => isSameMonth(m, next))) setMonth(next, false);
  };

  return {
    today: d.today,
    selectedDate,
    selectedRange,
    viewMonth,
    focusedDate: d.focusedDate,
    hoveredDate: d.hoveredDate,
    setHoveredDate: d.setHoveredDate,
    focusRequest: d.focusRequest,
    setMonth,
    selectDate,
    focusDate,
  };
};
const computePreviewRange = (
  mode: "single" | "range",
  selectedRange: DateRange,
  hoveredDate: Date | null,
): DateRange => {
  if (mode !== "range" || !selectedRange.start || selectedRange.end || !hoveredDate) {
    return EMPTY_RANGE;
  }
  const startTime = startOfDay(selectedRange.start).getTime();
  const hoverTime = startOfDay(hoveredDate).getTime();
  return hoverTime < startTime
    ? { start: startOfDay(hoveredDate), end: startOfDay(selectedRange.start) }
    : { start: startOfDay(selectedRange.start), end: startOfDay(hoveredDate) };
};

const CalendarFooter = ({
  showTodayButton,
  disabled,
  label,
  onJumpToday,
  footer,
}: {
  showTodayButton: boolean;
  disabled: boolean;
  label: string;
  onJumpToday: () => void;
  footer?: CalendarProps["footer"];
}) => {
  if (!showTodayButton && !footer) return null;
  return (
    <div data-slot="calendar-footer" className="mt-2 flex items-center justify-between gap-2 pt-1">
      {showTodayButton ? (
        <button
          type="button"
          disabled={disabled}
          onClick={onJumpToday}
          className="cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-2 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        >
          {label}
        </button>
      ) : (
        <span />
      )}
      {footer}
    </div>
  );
};

interface CalendarMonthsProps {
  months: Date[];
  weekdays: string[];
  locale: string;
  weekStartsOn: 0 | 1;
  highlightKeys: Set<string>;
  labels: CalendarLabels;
  props: CalendarProps;
  state: ReturnType<typeof useCalendarState>;
}

const CalendarMonths = ({
  months,
  weekdays,
  locale,
  weekStartsOn,
  highlightKeys,
  labels,
  props,
  state,
}: CalendarMonthsProps) => {
  const mode = props.mode ?? "single";
  const previewRange = computePreviewRange(mode, state.selectedRange, state.hoveredDate);
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      {months.map((month) => (
        <CalendarGrid
          key={dateKey(month)}
          month={month}
          weekdays={weekdays}
          locale={locale}
          weekStartsOn={weekStartsOn}
          mode={mode}
          size={props.size ?? "md"}
          radius={props.radius ?? "md"}
          accent={props.accent ?? "primary"}
          selectedDate={state.selectedDate}
          selectedRange={state.selectedRange}
          previewRange={previewRange}
          focusedDate={state.focusedDate}
          today={state.today}
          highlightKeys={highlightKeys}
          minDate={props.minDate}
          maxDate={props.maxDate}
          isDateDisabled={props.isDateDisabled}
          showOutsideDays={props.showOutsideDays ?? true}
          showWeekNumbers={Boolean(props.showWeekNumbers)}
          disabled={Boolean(props.disabled)}
          readOnly={Boolean(props.readOnly)}
          weekNumberLabel={labels.weekNumber}
          renderDay={props.renderDay}
          onSelect={state.selectDate}
          onHoverDate={mode === "range" ? state.setHoveredDate : undefined}
          onFocusDate={(next) => state.focusDate(next, months)}
          gridLabel={formatMonthTitle(month, locale)}
        />
      ))}
    </div>
  );
};

const jumpToToday = (props: CalendarProps, state: ReturnType<typeof useCalendarState>) => {
  const now = state.today ?? startOfDay(new Date());
  state.setMonth(now);
  if (
    props.mode !== "range" &&
    !isDateBlocked(now, props.minDate, props.maxDate, props.isDateDisabled)
  ) {
    state.selectDate(now);
  }
};

const resolveCalendarConfig = (props: CalendarProps) => ({
  locale: props.locale ?? "zh-CN",
  weekStartsOn: props.weekStartsOn ?? (0 as const),
  variant: props.variant ?? ("default" as const),
  size: props.size ?? ("md" as const),
  accent: props.accent ?? ("primary" as const),
  captionLayout: props.captionLayout ?? ("label" as const),
  monthCount: props.numberOfMonths ?? 1,
});

const useCalendarFocusSync = (
  rootRef: React.RefObject<HTMLDivElement | null>,
  focusRequest: { key: string; seq: number } | null,
) => {
  useEffect(() => {
    if (!focusRequest) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-day="${focusRequest.key}"]`)
      ?.focus();
  }, [rootRef, focusRequest]);
};

const buildHeaderProps = (
  props: CalendarProps,
  months: Date[],
  cfg: ReturnType<typeof resolveCalendarConfig>,
  state: ReturnType<typeof useCalendarState>,
  labels: CalendarLabels,
) => ({
  months,
  locale: cfg.locale,
  captionLayout: cfg.captionLayout,
  fromYear: props.fromYear,
  toYear: props.toYear,
  minDate: props.minDate,
  maxDate: props.maxDate,
  labels,
  disabled: Boolean(props.disabled),
  onPrev: () => state.setMonth(addMonths(state.viewMonth, -1)),
  onNext: () => state.setMonth(addMonths(state.viewMonth, 1)),
  onSelectMonth: state.setMonth,
});

export const Calendar = (props: CalendarProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const state = useCalendarState(props);
  const cfg = resolveCalendarConfig(props);
  const labels = useMemo(() => ({ ...DEFAULT_CALENDAR_LABELS, ...props.labels }), [props.labels]);
  const months = Array.from({ length: cfg.monthCount }, (_, i) => addMonths(state.viewMonth, i));
  const weekdays = getWeekdayLabels(cfg.locale, cfg.weekStartsOn);
  const highlightKeys = useMemo(
    () => new Set((props.highlightDates ?? []).map(dateKey)),
    [props.highlightDates],
  );
  useCalendarFocusSync(rootRef, state.focusRequest);

  return (
    <div
      ref={rootRef}
      data-slot="calendar"
      data-variant={cfg.variant}
      data-size={cfg.size}
      data-accent={cfg.accent}
      data-disabled={props.disabled ? "" : undefined}
      data-readonly={props.readOnly ? "" : undefined}
      aria-label={props["aria-label"]}
      className={cn(
        calendarRootVariants({ variant: cfg.variant, size: cfg.size }),
        props.disabled && "opacity-60",
        props.className,
      )}
      style={props.style}
    >
      <CalendarHeader {...buildHeaderProps(props, months, cfg, state, labels)} />
      <CalendarMonths
        months={months}
        weekdays={weekdays}
        locale={cfg.locale}
        weekStartsOn={cfg.weekStartsOn}
        highlightKeys={highlightKeys}
        labels={labels}
        props={props}
        state={state}
      />
      <CalendarFooter
        showTodayButton={Boolean(props.showTodayButton)}
        disabled={Boolean(props.disabled)}
        label={labels.today}
        onJumpToday={() => jumpToToday(props, state)}
        footer={props.footer}
      />
    </div>
  );
};
