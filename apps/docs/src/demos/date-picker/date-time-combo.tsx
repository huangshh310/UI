"use client";

import { DatePicker, Select } from "@matt-ui/ui";
import { useState } from "react";

const TIME_OPTIONS = [
  { value: "10:00", label: "上午 10:00" },
  { value: "14:00", label: "下午 14:00" },
  { value: "16:30", label: "下午 16:30" },
  { value: "19:00", label: "晚间 19:00" },
];

export default function DatePickerDateTimeComboDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 21));
  const [time, setTime] = useState<string | null>("14:00");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_160px]">
        <DatePicker
          label="导览日期"
          accent="signal"
          value={date}
          onValueChange={setDate}
          className="max-w-none"
        />
        <Select label="预约时段" options={TIME_OPTIONS} value={time} onValueChange={setTime} />
      </div>
      <p className="m-0 font-mono text-xs text-muted-foreground tabular-nums">
        已选导览场次：{date ? date.toLocaleDateString("zh-CN") : "待选日期"} · {time ?? "待选时段"}
      </p>
    </div>
  );
}
