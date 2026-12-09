"use client";

/**
 * DatePicker：日期与区间选择器，支持左侧快捷预设、毛玻璃浮层、校验反馈与一键清空。
 * 内置碰撞感知定位、Escape 关闭与关闭后焦点自动归位。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Calendar as CalendarIcon, ChevronDown, X } from "lucide-react";
import { useId, useState } from "react";
import { Calendar, type DateRange } from "../calendar/index.js";
import { DatePickerMessage, PresetRail, serializeHiddenValue } from "./date-picker-parts.js";
import type {
  DatePickerPreset,
  DatePickerProps,
  DatePickerRadius,
  DatePickerSize,
  DatePickerVariant,
} from "./date-picker.types.js";
import {
  datePickerPopupVariants,
  datePickerTriggerVariants,
  formatDisplayText,
} from "./date-picker.variants.js";

const EMPTY_RANGE: DateRange = { start: null, end: null };

const CLEAR_BTN_CLASSES =
  "absolute top-1/2 right-8 inline-flex size-5.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const useDatePickerState = (props: DatePickerProps) => {
  const mode = props.mode ?? "single";
  const [open, setOpen] = useState(false);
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

interface TriggerFieldProps {
  triggerId: string;
  label?: string;
  labelId: string;
  valueId: string;
  messageId?: string;
  ariaLabel?: string;
  display: string | null;
  placeholder: string;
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
      aria-required={p.required || undefined}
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
      <button type="button" aria-label="清除日期" onClick={p.onClear} className={CLEAR_BTN_CLASSES}>
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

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

const resolvePickerOptions = (props: DatePickerProps, mode: "single" | "range") => ({
  locale: props.locale ?? "zh-CN",
  variant: (props.variant ?? "default") as DatePickerVariant,
  size: (props.size ?? "md") as DatePickerSize,
  radius: (props.radius ?? "md") as DatePickerRadius,
  placeholder: props.placeholder ?? (mode === "range" ? "选择日期区间" : "选择日期"),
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
    opts.locale,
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
  const opts = resolvePickerOptions(props, state.mode);

  return (
    <div
      data-slot="date-picker"
      data-variant={opts.variant}
      data-size={opts.size}
      className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
    >
      <DatePickerLabel label={props.label} id={ids.labelId} htmlFor={ids.triggerId} />
      <DatePickerHiddenInput name={props.name} state={state} />
      <DatePickerPopover props={props} state={state} opts={opts} ids={ids} />
      <DatePickerMessage id={ids.messageId} error={props.error} hint={props.hint} />
    </div>
  );
};
