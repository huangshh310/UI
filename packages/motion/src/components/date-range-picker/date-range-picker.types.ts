import type { ComponentProps } from "react";

export interface DateRange {
  start: Date;
  end: Date;
}

export type DateRangeCompareMode = "off" | "previous" | "year";

export interface DateRangePreset {
  id: string;
  label: string;
  range: (today: Date) => DateRange;
}

export type DateRangePickerSurface = "clean" | "classic";

export interface DateRangePickerLabels {
  dialogAria: string;
  presetsAria: string;
  custom: string;
  prevMonth: string;
  nextMonth: string;
  compareLabel: string;
  compareAria: string;
  compareOff: string;
  comparePrevious: string;
  compareYear: string;
  cancel: string;
  apply: string;
  today: string;
  daysCount: (days: number) => string;
  pendingEnd: (startLabel: string) => string;
  comparePrefix: string;
}

export interface DateRangePickerProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (
    range: DateRange,
    compareRange: DateRange | null,
    compareMode: DateRangeCompareMode,
  ) => void;
  presets?: readonly DateRangePreset[];
  compare?: boolean;
  compareMode?: DateRangeCompareMode;
  defaultCompare?: DateRangeCompareMode;
  onCompareModeChange?: (mode: DateRangeCompareMode) => void;
  weekStartsOn?: 0 | 1;
  min?: Date;
  max?: Date;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  today?: Date;
  disabled?: boolean;
  surface?: DateRangePickerSurface;
  labels?: Partial<DateRangePickerLabels>;
}
