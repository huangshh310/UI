"use client";

/**
 * DatePicker：日期与区间选择器，支持左侧快捷预设、毛玻璃浮层、校验反馈与一键清空。
 * 内置碰撞感知定位、Escape 关闭与关闭后焦点自动归位。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { Calendar, type DateRange } from "../calendar/index.js";
import { DatePickerMessage, PresetRail, serializeHiddenValue } from "./date-picker-parts.js";
import { TriggerField } from "./date-picker-trigger.js";
import type {
  DatePickerLabels,
  DatePickerPreset,
  DatePickerProps,
  DatePickerRadius,
  DatePickerSize,
  DatePickerVariant,
} from "./date-picker.types.js";
import {
  DEFAULT_DATE_PICKER_LABELS,
  datePickerPopupVariants,
  formatDisplayText,
  formatShortDate,
} from "./date-picker.variants.js";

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
