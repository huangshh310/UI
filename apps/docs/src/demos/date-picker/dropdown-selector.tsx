"use client";

import { DatePicker } from "@matt-ui/ui";
import { useState } from "react";

export default function DatePickerDropdownSelectorDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 18));

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <DatePicker
        label="展览开幕日期"
        captionLayout="dropdown"
        fromYear={2022}
        toYear={2030}
        showWeekNumbers
        weekStartsOn={1}
        accent="signal"
        variant="elevated"
        radius="lg"
        showTodayButton
        value={date}
        onValueChange={setDate}
        hint="支持年月下拉跨年直达与左侧 ISO 周号对照"
      />
    </div>
  );
}
