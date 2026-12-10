"use client";

/**
 * 约束时段：营业时间 09:00–18:00，午休 12:00–13:00 不可预约。
 * min/max 之外的小时灰化，落在禁用时段的分钟档位不可选，输入越界同样拦截。
 */
import { TimePicker } from "@matt-ui/ui";
import { useState } from "react";

const isLunchBreak = (time: string) => {
  const [hour] = time.split(":").map(Number);
  return hour === 12;
};

export default function TimePickerConstraintsDemo() {
  const [value, setValue] = useState<string | null>("10:30");

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <TimePicker
        label="到店预约"
        hint="营业 09:00–18:00，午休 12:00–13:00 不接待"
        value={value}
        onValueChange={setValue}
        min="09:00"
        max="18:00"
        step={30}
        isTimeUnavailable={isLunchBreak}
        showNow
        clearable
        variant="filled"
      />
      <div className="flex flex-col gap-0.5 px-1 text-[11px] text-muted-foreground">
        <p className="m-0">· 展开浮层查看 08 点、19 点等灰化小时</p>
        <p className="m-0">· 选中 12 点后，午休时段的分钟档位不可选</p>
        <p className="m-0">· 试试输入「8:00」或「12:30」观察拦截提示</p>
      </div>
    </div>
  );
}
