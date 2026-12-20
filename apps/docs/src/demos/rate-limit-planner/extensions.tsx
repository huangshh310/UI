"use client";

import { type PlannedRun, RateLimitPlanner } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { EXTENSIONS_INITIAL_RUNS, EXTENSIONS_PLAN_DATA } from "./data";

export default function RateLimitPlannerExtensionsDemo() {
  const [runs, setRuns] = useState<PlannedRun[]>(EXTENSIONS_INITIAL_RUNS);
  const [pool, setPool] = useState("anthropic");
  const [scale, setScale] = useState(1);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <RateLimitPlanner
        title="多池与多维限流调度台"
        data={EXTENSIONS_PLAN_DATA}
        runs={runs}
        onRunsChange={setRuns}
        activePool={pool}
        onActivePoolChange={setPool}
        pinnable
        showDayToggle
        capacityScales={[1, 1.5, 2]}
        capacityScale={scale}
        onCapacityScaleChange={setScale}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          悬停“错峰排期 / 移至 /
          转至”可预演曲线与目标轮廓，支持单步撤销、维度切换、锁钉约束与倍率扩容模拟
        </span>
        <button
          type="button"
          onClick={() => {
            setRuns(EXTENSIONS_INITIAL_RUNS);
            setPool("anthropic");
            setScale(1);
          }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
