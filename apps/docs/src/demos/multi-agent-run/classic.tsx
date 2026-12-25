"use client";

import { MultiAgentRun } from "@matt-ui/motion";
import { useState } from "react";
import { SPRING_LAUNCH_DONE_SAMPLE, SPRING_LAUNCH_STOPPED_SAMPLE } from "./data";

export default function MultiAgentRunClassicDemo() {
  const [restarted, setRestarted] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-wrap items-start justify-center gap-6 p-4">
      <div className="flex w-full max-w-[380px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 全部完成态（展示分组摘要与 17/17 汇总）
        </span>
        <MultiAgentRun
          data={SPRING_LAUNCH_DONE_SAMPLE}
          surface="classic"
          height={280}
          onRestart={() => setRestarted((prev) => !prev)}
        />
      </div>
      <div className="flex w-full max-w-[380px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 中途停止态（{restarted ? "已触发重新运行" : "未完成项转为停止方块图标"}）
        </span>
        <MultiAgentRun
          data={restarted ? SPRING_LAUNCH_DONE_SAMPLE : SPRING_LAUNCH_STOPPED_SAMPLE}
          surface="classic"
          height={280}
          onRestart={() => setRestarted((prev) => !prev)}
        />
      </div>
    </div>
  );
}
