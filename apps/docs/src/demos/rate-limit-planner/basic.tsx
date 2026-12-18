"use client";

import { type PlannedRun, RateLimitPlanner } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const INITIAL_RUNS: PlannedRun[] = [
  { id: "triage", name: "收件箱分诊", start: 480, peak: 46_000, rise: 30, halfLife: 60 },
  { id: "research", name: "线索调研", start: 890, peak: 82_000, rise: 60, halfLife: 90 },
  { id: "report", name: "报告生成", start: 930, peak: 74_000, rise: 40, halfLife: 60 },
  { id: "review", name: "代码评审", start: 1110, peak: 36_000, rise: 30, halfLife: 45 },
];

export function RateLimitPlannerBasicDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(INITIAL_RUNS);
  const [selected, setSelected] = useState<string>("research");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        title="限流排期"
        runs={runs}
        onRunsChange={setRuns}
        selected={selected}
        onSelectedChange={setSelected}
        limit={120_000}
        buffer={0.8}
        startHour={6}
        now={630}
        checkpoint={{ at: 1380, label: "夜间批处理" }}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>拖动时间条、键盘 ←/→ 微调，或点击“错峰排期”与右下角一键挪移</span>
        <button
          type="button"
          onClick={() => {
            setRuns(INITIAL_RUNS);
            setSelected("research");
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
