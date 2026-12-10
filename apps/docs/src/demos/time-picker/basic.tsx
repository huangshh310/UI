"use client";

/**
 * 基础用法：点击触发器展开滚动列浮层，时/分滚动列吸附档位，
 * 受控值实时回显；「现在」一键设为当前时间。
 */
import { TimePicker } from "@matt-ui/ui";
import { useState } from "react";

export default function TimePickerBasicDemo() {
  const [value, setValue] = useState<string | null>("09:30");

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <TimePicker
        label="每日站会"
        hint="团队成员的本地时间"
        value={value}
        onValueChange={setValue}
        showNow
        placeholder="选择开始时间"
      />
      <p className="px-1 font-mono text-[11px] text-muted-foreground">
        当前值：{value ?? "（未选择）"}
      </p>
    </div>
  );
}
