"use client";

/**
 * Calendar 头部：支持纯文本月份标题与原生年月下拉直达两种形态。
 */
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { dateKey, formatMonthTitle, getMonthLabels } from "./calendar-date.js";
import type { CalendarCaptionLayout } from "./calendar.types.js";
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
  onPrev: () => void;
  onNext: () => void;
  onSelectMonth: (month: Date) => void;
}

const CaptionSelect = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: { value: number; text: string }[];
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
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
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
  onSelectMonth,
}: {
  month: Date;
  locale: string;
  fromYear: number;
  toYear: number;
  onSelectMonth: (next: Date) => void;
}) => {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const minY = Math.min(fromYear, year);
  const maxY = Math.max(toYear, year);
  const yearOptions = Array.from({ length: maxY - minY + 1 }, (_, i) => ({
    value: minY + i,
    text: `${minY + i}年`,
  }));
  const monthOptions = getMonthLabels(locale).map((text, value) => ({ value, text }));

  return (
    <div className="flex flex-1 items-center justify-center gap-1.5">
      <CaptionSelect
        label="选择年份"
        value={year}
        options={yearOptions}
        onChange={(nextYear) => onSelectMonth(new Date(nextYear, monthIndex, 1))}
      />
      <CaptionSelect
        label="选择月份"
        value={monthIndex}
        options={monthOptions}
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
        aria-label="上个月"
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
        aria-label="下个月"
        onClick={props.onNext}
        className={calendarNavButtonVariants()}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
};
