"use client";

import { type PlannedRun, RateLimitPlanner } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { CLASSIC_PLAN_DATA, CLASSIC_PLAN_RUNS } from "./data";

export default function RateLimitPlannerClassicDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(CLASSIC_PLAN_RUNS);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        surface="classic"
        title="Token 速率配额 · 实测与预测"
        data={CLASSIC_PLAN_DATA}
        runs={runs}
        onRunsChange={setRuns}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Classic 圆角表面：当前时刻前以实线展示实测流量，之后以虚线展示计划负载</span>
        <button
          type="button"
          onClick={() => setRuns(CLASSIC_PLAN_RUNS)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
