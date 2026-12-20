"use client";

/**
 * 文案与格式覆盖：labels 替换底栏、清空、列名与错误提示，locale 与 hourCycle 决定展示格式，浮层打开状态受控。
 */
import { TimePicker } from "@matt-ui/ui";
import { useState } from "react";

export default function TimePickerLabelsDemo() {
  const [value, setValue] = useState<string | null>("14:30");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <TimePicker
        label="Reminder"
        value={value}
        onValueChange={setValue}
        open={open}
        onOpenChange={setOpen}
        hourCycle={12}
        locale="en-US"
        showNow
        min="08:00"
        max="20:00"
        labels={{
          placeholder: "Pick a time",
          now: "Now",
          done: "Done",
          clear: "Clear time",
          invalidFormat: "Unrecognized time",
          outOfRange: "Outside 8 AM – 8 PM",
          hour: "Hour",
          minute: "Minute",
          second: "Second",
          meridiem: "AM or PM",
          am: "AM",
          pm: "PM",
        }}
      />
      <p className="px-1 font-mono text-[11px] text-muted-foreground">
        value={value ?? "null"} · open={String(open)}
      </p>
    </div>
  );
}
