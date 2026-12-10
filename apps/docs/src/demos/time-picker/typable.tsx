"use client";

/**
 * 可输入 + 步长吸附：直接键入「938」「下午2点半」「18:23」等自由格式，
 * Enter 或失焦时解析并吸附到 15 分钟档位；非法输入回退并提示错误。
 */
import { TimePicker } from "@matt-ui/ui";
import { useState } from "react";

const SAMPLES = ["938", "14:23", "下午2:30", "2330"];

export default function TimePickerTypableDemo() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <TimePicker
        label="排期时间"
        hint="支持直接输入，自动吸附到 15 分钟档位；非法输入自动提示"
        value={value}
        onValueChange={setValue}
        step={15}
        clearable
        placeholder="如 938 或 14:30"
      />
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <span className="text-[11px] text-muted-foreground">试试：</span>
        {SAMPLES.map((sample) => (
          <kbd
            key={sample}
            className="rounded-md border border-solid border-border/80 bg-secondary/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            {sample}
          </kbd>
        ))}
      </div>
      <p className="px-1 font-mono text-[11px] text-muted-foreground">
        存储值（24h）：{value ?? "（未选择）"}
      </p>
    </div>
  );
}
