"use client";

import { SegmentedControl, ThinkingState } from "@matt-ui/motion";
import { useState } from "react";
import { GATEWAY_STEPS } from "./data";

type DemoMode = "timeline" | "minimal";

const MODE_ITEMS: { value: DemoMode; label: string }[] = [
  { value: "timeline", label: "分步推理" },
  { value: "minimal", label: "极简微光" },
];

const isMode = (value: string): value is DemoMode =>
  MODE_ITEMS.some((item) => item.value === value);

export default function ThinkingStateBasic() {
  const [mode, setMode] = useState<DemoMode>("timeline");
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="展示形态"
          value={mode}
          onValueChange={(value) => {
            if (isMode(value)) setMode(value);
          }}
          items={MODE_ITEMS}
        />
      </div>
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        核查多活架构下最近一次网关延迟抖动的根因与修复建议。
      </div>
      {mode === "minimal" ? (
        <div className="flex min-h-[92px] items-center justify-center rounded-xl bg-card px-5 py-6 ring-1 ring-border shadow-xs">
          <ThinkingState variant="minimal" />
        </div>
      ) : (
        <ThinkingState
          data={GATEWAY_STEPS}
          labels={{ done: "推理完成" }}
          loop
          stepMs={1200}
          onDone={(seconds) => setMessage(`本轮推理耗时 ${seconds} 秒`)}
        />
      )}
      <output className="min-h-4 text-xs text-muted-foreground">
        {mode === "minimal" ? "极简字形扫光：2.25s 停顿—扫光—停顿循环，无背景矩形溢光。" : message}
      </output>
    </div>
  );
}
