"use client";

/**
 * 示例：五种创意特色推理选择器同步联动矩阵（精密旋钮、共振频谱、星轨跃迁、航空拨片、点阵脉冲）。
 */
import { ReasoningEffortPicker, type ReasoningEffortLevel } from "@matt-ui/ui";
import { useState } from "react";

const LEVEL_NAMES: Record<ReasoningEffortLevel, string> = {
  low: "快速 · 2K",
  medium: "均衡 · 8K",
  high: "深度 · 24K",
  max: "极致 · 64K",
};

export default function ReasoningEffortCreativeDemo() {
  const [level, setLevel] = useState<ReasoningEffortLevel>("high");

  return (
    <div className="flex w-full max-w-3xl flex-col gap-5 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 px-3.5 py-2 text-xs dark:bg-white/[0.04]">
        <span className="text-muted-foreground">操作任意一个选择器，五种仪器同步响应</span>
        <span
          data-testid="creative-effort-readout"
          className="font-mono font-medium text-foreground tabular-nums"
        >
          当前档位：{LEVEL_NAMES[level]}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ReasoningEffortPicker value={level} onValueChange={setLevel} variant="dial" />
        <ReasoningEffortPicker value={level} onValueChange={setLevel} variant="spectrum" />
        <ReasoningEffortPicker value={level} onValueChange={setLevel} variant="rack" />
        <ReasoningEffortPicker value={level} onValueChange={setLevel} variant="matrix" />
        <div className="md:col-span-2">
          <ReasoningEffortPicker value={level} onValueChange={setLevel} variant="orbit" />
        </div>
      </div>
    </div>
  );
}
