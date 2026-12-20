"use client";

/**
 * 示例：受控浮层开合与英文文案。open / onOpenChange 由外部状态驱动，
 * 外部按钮可直接打开日历；formatDate 与 labels 覆盖默认的中文日期格式与文案。
 */
import { Button, DatePicker } from "@matt-ui/ui";
import { useState } from "react";

const formatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function DatePickerControlledDemo() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | null>(null);

  return (
    <div className="flex w-full max-w-xs flex-col gap-2.5">
      <DatePicker
        label="Due date"
        locale="en-US"
        open={open}
        onOpenChange={setOpen}
        value={date}
        onValueChange={setDate}
        formatDate={(value) => formatter.format(value)}
        labels={{ placeholder: "Pick a due date", clear: "Clear due date" }}
        required
      />
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Open calendar
      </Button>
    </div>
  );
}
