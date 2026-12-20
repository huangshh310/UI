// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DatePicker：日期与区间选择器，支持左侧快捷预设、毛玻璃浮层、校验反馈与一键清空。
 * 内置碰撞感知定位、Escape 关闭与关闭后焦点自动归位。
 */

import {
  Calendar,
  type CalendarAccent,
  type CalendarCaptionLayout,
  type CalendarRadius,
  type DateRange,
} from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Calendar as CalendarIcon, ChevronDown, X } from "lucide-react";
import { type CSSProperties, useId, useMemo, useState } from "react";

/** 默认文案 */
export const DEFAULT_DATE_PICKER_LABELS: DatePickerLabels = {
  placeholder: "选择日期",
  rangePlaceholder: "选择日期区间",
  clear: "清除日期",
};

export const datePickerTriggerVariants = cva(
  "group inline-flex w-full cursor-pointer items-center justify-between gap-2.5 border border-solid font-sans text-foreground select-none transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) data-popup-open:border-ring outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary data-popup-open:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 dark:border-white/12 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.5)]",
      },
      size: {
        sm: "h-8.5 px-2.5 text-xs",
        md: "h-9.5 px-3 text-sm",
        lg: "h-11 px-3.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive data-popup-open:border-destructive focus-visible:border-destructive focus-visible:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
      invalid: false,
    },
  },
);

export const datePickerPopupVariants = cva(
  "origin-(--transform-origin) overflow-hidden border border-solid border-border/80 bg-popover/96 text-popover-foreground backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
  {
    variants: {
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
    },
    defaultVariants: {
      radius: "md",
    },
  },
);

/** 默认日期格式：按 locale 输出年月日数字 */
export const formatShortDate = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" }).format(
    date,
  );

export const formatDisplayText = (
  mode: "single" | "range",
  value: Date | null,
  range: DateRange,
  formatDate: (date: Date) => string,
): string | null => {
  if (mode === "single") return value ? formatDate(value) : null;
  if (!range.start) return null;
  const start = formatDate(range.start);
  return range.end ? `${start} – ${formatDate(range.end)}` : `${start} – …`;
};

const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  Boolean(
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate(),
  );

export const isPresetActive = (
  preset: DatePickerPreset,
  mode: "single" | "range",
  value: Date | null,
  range: DateRange,
) => {
  if (mode === "range") {
    return isSameDay(preset.range?.start, range.start) && isSameDay(preset.range?.end, range.end);
  }
  return isSameDay(preset.value, value);
};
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
const PresetRail = ({
  presets,
  mode,
  value,
  range,
  onPick,
}: {
  presets: DatePickerPreset[];
  mode: "single" | "range";
  value: Date | null;
  range: DateRange;
  onPick: (preset: DatePickerPreset) => void;
}) => (
  <div className="flex flex-wrap gap-1 p-2 sm:w-32 sm:flex-col">
    {presets.map((preset) => {
      const active = isPresetActive(preset, mode, value, range);
      return (
        <button
          key={preset.label}
          type="button"
          onClick={() => onPick(preset)}
          className={cn(
            "h-8 cursor-pointer rounded-lg border border-solid border-transparent px-2.5 text-left font-sans text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
            active
              ? "bg-signal/12 text-foreground dark:bg-signal/20"
              : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          {preset.label}
        </button>
      );
    })}
  </div>
);

const DatePickerMessage = ({ id, error, hint }: { id: string; error?: string; hint?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs font-medium text-destructive">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={id} className="m-0 text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null;
};

const formatHiddenDate = (d: Date | null) =>
  d
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    : "";

const serializeHiddenValue = (mode: "single" | "range", value: Date | null, range: DateRange) =>
  mode === "range"
    ? range.start || range.end
      ? `${formatHiddenDate(range.start)}/${formatHiddenDate(range.end)}`
      : ""
    : formatHiddenDate(value);
const CLEAR_BTN_CLASSES =
  "absolute top-1/2 right-8 inline-flex size-5.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

interface TriggerFieldProps {
  triggerId: string;
  label?: string;
  labelId: string;
  valueId: string;
  messageId?: string;
  ariaLabel?: string;
  display: string | null;
  placeholder: string;
  clearLabel: string;
  canClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  variant: DatePickerVariant;
  size: DatePickerSize;
  radius: DatePickerRadius;
  onClear: () => void;
}

const TriggerValue = ({
  showSrLabel,
  ariaLabel,
  valueId,
  display,
  placeholder,
  canClear,
}: {
  showSrLabel: boolean;
  ariaLabel?: string;
  valueId: string;
  display: string | null;
  placeholder: string;
  canClear: boolean;
}) => (
  <span className={cn("inline-flex min-w-0 items-center gap-2", canClear && "pr-7")}>
    <CalendarIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    {showSrLabel && <span className="sr-only">{ariaLabel} </span>}
    <span id={valueId} className={cn("truncate tabular-nums", !display && "text-muted-foreground")}>
      {display ?? placeholder}
    </span>
  </span>
);

const TriggerField = (p: TriggerFieldProps) => (
  <div className="relative">
    <Popover.Trigger
      id={p.triggerId}
      disabled={p.disabled || p.readOnly}
      aria-labelledby={p.label ? `${p.labelId} ${p.valueId}` : undefined}
      aria-describedby={p.messageId}
      data-required={p.required || undefined}
      aria-invalid={p.invalid || undefined}
      className={datePickerTriggerVariants({
        variant: p.variant,
        size: p.size,
        radius: p.radius,
        invalid: p.invalid,
      })}
    >
      <TriggerValue
        showSrLabel={Boolean(!p.label && p.ariaLabel)}
        ariaLabel={p.ariaLabel}
        valueId={p.valueId}
        display={p.display}
        placeholder={p.placeholder}
        canClear={p.canClear}
      />
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal) group-data-popup-open:rotate-180"
      />
    </Popover.Trigger>
    {p.canClear && (
      <button
        type="button"
        data-slot="date-picker-clear"
        aria-label={p.clearLabel}
        onClick={p.onClear}
        className={CLEAR_BTN_CLASSES}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);
const EMPTY_RANGE: DateRange = { start: null, end: null };

const useDatePickerState = (props: DatePickerProps) => {
  const mode = props.mode ?? "single";
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const open = props.open ?? innerOpen;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };
  const [innerValue, setInnerValue] = useState<Date | null>(props.defaultValue ?? null);
  const [innerRange, setInnerRange] = useState<DateRange>(props.defaultRange ?? EMPTY_RANGE);

  const currentValue = props.value !== undefined ? props.value : innerValue;
  const currentRange = props.range !== undefined ? props.range : innerRange;

  const commitValue = (next: Date | null) => {
    if (props.value === undefined) setInnerValue(next);
    props.onValueChange?.(next);
    if (next) setOpen(false);
  };

  const commitRange = (next: DateRange) => {
    if (props.range === undefined) setInnerRange(next);
    props.onRangeChange?.(next);
    if (next.start && next.end) setOpen(false);
  };

  const pickPreset = (preset: DatePickerPreset) => {
    if (mode === "range" && preset.range) commitRange(preset.range);
    else if (preset.value) commitValue(preset.value);
  };

  const clear = () => {
    if (mode === "range") commitRange(EMPTY_RANGE);
    else commitValue(null);
  };

  return {
    mode,
    open,
    setOpen,
    currentValue,
    currentRange,
    commitValue,
    commitRange,
    pickPreset,
    clear,
  };
};

interface PopoverBodyProps {
  props: DatePickerProps;
  state: ReturnType<typeof useDatePickerState>;
  locale: string;
  months: 1 | 2;
  radius: DatePickerRadius;
}

const PopoverBody = ({ props, state, locale, months, radius }: PopoverBodyProps) => (
  <Popover.Portal>
    <Popover.Positioner
      sideOffset={6}
      align={props.align ?? "start"}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup className={datePickerPopupVariants({ radius })}>
        <div className="flex flex-col sm:flex-row">
          {(props.presets?.length ?? 0) > 0 && (
            <PresetRail
              presets={props.presets ?? []}
              mode={state.mode}
              value={state.currentValue}
              range={state.currentRange}
              onPick={state.pickPreset}
            />
          )}
          <Calendar
            variant="ghost"
            size="sm"
            radius={props.calendarRadius ?? "md"}
            accent={props.accent}
            captionLayout={props.captionLayout}
            fromYear={props.fromYear}
            toYear={props.toYear}
            showWeekNumbers={props.showWeekNumbers}
            mode={state.mode}
            value={state.currentValue}
            range={state.currentRange}
            onValueChange={state.commitValue}
            onRangeChange={state.commitRange}
            numberOfMonths={months}
            locale={locale}
            weekStartsOn={props.weekStartsOn}
            showTodayButton={props.showTodayButton}
            minDate={props.minDate}
            maxDate={props.maxDate}
            isDateDisabled={props.isDateDisabled}
          />
        </div>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

const resolvePickerOptions = (
  props: DatePickerProps,
  mode: "single" | "range",
  labels: DatePickerLabels,
) => ({
  locale: props.locale ?? "zh-CN",
  clearLabel: labels.clear,
  variant: (props.variant ?? "default") as DatePickerVariant,
  size: (props.size ?? "md") as DatePickerSize,
  radius: (props.radius ?? "md") as DatePickerRadius,
  placeholder:
    props.placeholder ?? (mode === "range" ? labels.rangePlaceholder : labels.placeholder),
  months: (props.numberOfMonths ?? (mode === "range" ? 2 : 1)) as 1 | 2,
});

const DatePickerHiddenInput = ({
  name,
  state,
}: {
  name?: string;
  state: ReturnType<typeof useDatePickerState>;
}) =>
  name ? (
    <input
      type="hidden"
      name={name}
      value={serializeHiddenValue(state.mode, state.currentValue, state.currentRange)}
    />
  ) : null;

const DatePickerLabel = ({
  label,
  id,
  htmlFor,
}: {
  label?: string;
  id: string;
  htmlFor: string;
}) =>
  label ? (
    <label
      id={id}
      htmlFor={htmlFor}
      className="text-[13px] font-medium tracking-tight text-foreground"
    >
      {label}
    </label>
  ) : null;

const DatePickerPopover = ({
  props,
  state,
  opts,
  ids,
}: {
  props: DatePickerProps;
  state: ReturnType<typeof useDatePickerState>;
  opts: ReturnType<typeof resolvePickerOptions>;
  ids: { triggerId: string; labelId: string; valueId: string; messageId: string };
}) => {
  const display = formatDisplayText(
    state.mode,
    state.currentValue,
    state.currentRange,
    props.formatDate ?? ((date) => formatShortDate(date, opts.locale)),
  );
  const canClear = Boolean(
    (props.clearable ?? true) && display && !props.disabled && !props.readOnly,
  );
  return (
    <Popover.Root open={state.open} onOpenChange={(next) => !props.readOnly && state.setOpen(next)}>
      <TriggerField
        {...opts}
        triggerId={ids.triggerId}
        label={props.label}
        labelId={ids.labelId}
        valueId={ids.valueId}
        messageId={props.error || props.hint ? ids.messageId : undefined}
        ariaLabel={props["aria-label"]}
        display={display}
        canClear={canClear}
        disabled={Boolean(props.disabled)}
        readOnly={Boolean(props.readOnly)}
        required={Boolean(props.required)}
        invalid={Boolean(props.error)}
        onClear={state.clear}
      />
      <PopoverBody props={props} state={state} {...opts} />
    </Popover.Root>
  );
};

export const DatePicker = (props: DatePickerProps) => {
  const baseId = useId();
  const ids = {
    triggerId: `${baseId}-trigger`,
    labelId: `${baseId}-label`,
    valueId: `${baseId}-value`,
    messageId: `${baseId}-message`,
  };
  const state = useDatePickerState(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_DATE_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const opts = resolvePickerOptions(props, state.mode, labels);

  return (
    <div
      data-slot="date-picker"
      data-variant={opts.variant}
      data-size={opts.size}
      className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
      style={props.style}
    >
      <DatePickerLabel label={props.label} id={ids.labelId} htmlFor={ids.triggerId} />
      <DatePickerHiddenInput name={props.name} state={state} />
      <DatePickerPopover props={props} state={state} opts={opts} ids={ids} />
      <DatePickerMessage id={ids.messageId} error={props.error} hint={props.hint} />
    </div>
  );
};
