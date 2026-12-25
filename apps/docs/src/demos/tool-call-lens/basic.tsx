"use client";

import { ToolCallLens, type ToolCallLensRange } from "@matt-ui/motion";
import { useState } from "react";
import { TOOL_CALL_LENS_DATASETS } from "./data";

export default function ToolCallLensBasicDemo() {
  const [range, setRange] = useState<ToolCallLensRange>("7d");

  return (
    <div className="mx-auto flex w-full max-w-[728px] flex-col items-center gap-3 p-2">
      <ToolCallLens data={TOOL_CALL_LENS_DATASETS[range]} range={range} onRangeChange={setRange} />
      <p className="m-0 w-full text-xs text-muted-foreground">
        在画布上拖拽可新建时间窗，拖动选区可平移，拖动两侧蓝边手柄可缩放，点击蓝色胶囊右侧关闭按钮或按{" "}
        <kbd className="rounded border border-border bg-secondary px-1 py-0.5 font-mono text-[10px]">
          Esc
        </kbd>{" "}
        可清除框选并恢复整周期统计。
      </p>
    </div>
  );
}
