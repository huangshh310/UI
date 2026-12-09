"use client";

import { Calendar } from "@matt-ui/ui";
import { useState } from "react";

export default function CalendarDropdownWeekDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 19));

  return (
    <div className="flex flex-col items-center gap-2.5">
      <Calendar
        captionLayout="dropdown"
        fromYear={2022}
        toYear={2030}
        showWeekNumbers
        weekStartsOn={1}
        accent="signal"
        variant="elevated"
        defaultMonth={new Date(2026, 10, 1)}
        value={date}
        onValueChange={setDate}
        showTodayButton
        footer={
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {date ? date.toLocaleDateString("zh-CN") : "未选择"}
          </span>
        }
        aria-label="年月下拉与周数日历"
      />
    </div>
  );
}
