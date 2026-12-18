"use client";

import { type PlannedRun, RateLimitPlanner } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const INITIAL_RUNS: PlannedRun[] = [
  { id: "ingest", name: "文档索引入库", start: 420, peak: 52_000, rise: 25, halfLife: 55 },
  { id: "eval", name: "回归评测套件", start: 780, peak: 68_000, rise: 35, halfLife: 70 },
  { id: "digest", name: "晚间摘要聚合", start: 1140, peak: 58_000, rise: 30, halfLife: 60 },
];

const ACTUAL_LOAD: readonly number[] = [
  4_000, 6_000, 12_000, 28_000, 48_000, 56_000, 50_000, 38_000, 28_000, 22_000, 18_000, 16_000,
  14_000,
];

export function RateLimitPlannerClassicDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(INITIAL_RUNS);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        surface="classic"
        title="Token 速率配额 · 实测与预测"
        runs={runs}
        onRunsChange={setRuns}
        limit={120_000}
        buffer={0.8}
        startHour={6}
        now={720}
        actual={ACTUAL_LOAD}
        checkpoint={{ at: 1320, label: "配额重置" }}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Classic 圆角表面：当前时刻前以实线展示实测流量，之后以虚线展示计划负载</span>
        <button
          type="button"
          onClick={() => setRuns(INITIAL_RUNS)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
