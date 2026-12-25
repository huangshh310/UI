"use client";

import {
  DateRangePicker,
  diffDaysInclusive,
  formatDateRange,
  type DateRange,
} from "@matt-ui/motion";
import { useState } from "react";
import { DEMO_SPRINT_INITIAL, DEMO_SPRINT_PRESETS, DEMO_TODAY } from "./data";

export default function DateRangePickerControlledDemo() {
  const [range, setRange] = useState<DateRange>(DEMO_SPRINT_INITIAL);

  return (
    <div className="min-h-[450px] w-full max-w-[652px] space-y-2 pt-1">
      <DateRangePicker
        value={range}
        onChange={(next) => setRange(next)}
        presets={DEMO_SPRINT_PRESETS}
        weekStartsOn={0}
        compare={false}
        today={DEMO_TODAY}
      />
      <output className="block text-xs text-muted-foreground tabular-nums">
        已选冲刺范围：{formatDateRange(range)}（共 {diffDaysInclusive(range.start, range.end)} 天）
      </output>
    </div>
  );
}
