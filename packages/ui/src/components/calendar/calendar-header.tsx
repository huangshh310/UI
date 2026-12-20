"use client";

/**
 * Calendar 头部：支持纯文本月份标题与原生年月下拉直达两种形态。
 */
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { dateKey, formatMonthTitle, getMonthLabels } from "./calendar-date.js";
import type { CalendarCaptionLayout, CalendarLabels } from "./calendar.types.js";
import { calendarNavButtonVariants } from "./calendar.variants.js";

const CAPTION_PILL_CLASS =
  "relative inline-flex h-7 items-center gap-1 rounded-lg border border-solid border-border/80 bg-card px-2 font-sans text-xs font-medium text-foreground tabular-nums transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-within:border-ring focus-within:ring-1 focus-within:ring-ring";

export interface CalendarHeaderProps {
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

export const CalendarHeader = (props: CalendarHeaderProps) => {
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
