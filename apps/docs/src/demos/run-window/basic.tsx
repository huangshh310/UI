"use client";

import { RunWindow } from "@matt-ui/motion";
import { useState } from "react";

const RANGE = [540, 1020] as const;
const NOW = 780;

export function RunWindowBasic() {
  const [span, setSpan] = useState<[number, number]>([630, 840]);
  const [opened, setOpened] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <RunWindow
        title="备份窗口"
        label="增量快照同步"
        agent={{ id: "scheduler", name: "调度代理" }}
        range={RANGE}
        start={span[0]}
        end={span[1]}
        now={NOW}
        step={15}
        actionLabel="查看"
        onChange={(nextStart: number, nextEnd: number) => setSpan([nextStart, nextEnd])}
        onAction={() => setOpened((v) => !v)}
      />
      {opened && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          可拖拽色块或两端手柄调整窗口，也可用方向键按 15 分钟步进微调。
        </p>
      )}
    </div>
  );
}
