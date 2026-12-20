"use client";

import { type PlannedRun, RateLimitPlanner } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { BASIC_PLAN_DATA, BASIC_PLAN_RUNS } from "./data";

export default function RateLimitPlannerBasicDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(BASIC_PLAN_RUNS);
  const [selected, setSelected] = useState<string>("research");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        title="限流排期"
        data={BASIC_PLAN_DATA}
        runs={runs}
        onRunsChange={setRuns}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>拖动时间条、键盘 ←/→ 微调，或点击“错峰排期”与右下角一键挪移</span>
        <button
          type="button"
          onClick={() => {
            setRuns(BASIC_PLAN_RUNS);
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
