"use client";

import { DatePicker, type DatePickerPreset, type DateRange } from "@matt-ui/ui";
import { useState } from "react";

const QUARTER_PRESETS: DatePickerPreset[] = [
  { label: "11 月整月", range: { start: new Date(2026, 10, 1), end: new Date(2026, 10, 30) } },
  { label: "Q4 季度", range: { start: new Date(2026, 9, 1), end: new Date(2026, 11, 31) } },
  { label: "秋季驻留周", range: { start: new Date(2026, 10, 9), end: new Date(2026, 10, 15) } },
  { label: "跨月展期", range: { start: new Date(2026, 10, 20), end: new Date(2026, 11, 6) } },
];

export default function DatePickerQuarterPresetsDemo() {
  const [range, setRange] = useState<DateRange>({
    start: new Date(2026, 10, 9),
    end: new Date(2026, 10, 15),
  });

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <DatePicker
        mode="range"
        accent="signal"
        calendarRadius="full"
        label="周期统计区间"
        presets={QUARTER_PRESETS}
        range={range}
        onRangeChange={setRange}
        hint="点击快捷预设一键选中月度或季度区间"
      />
    </div>
  );
}
