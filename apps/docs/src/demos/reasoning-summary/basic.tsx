"use client";

import { ReasoningSummary } from "@matt-ui/ui";
import { Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { BASIC_MODELS, BASIC_SOURCES, FULL_STEPS } from "./data";

export default function ReasoningSummaryBasicDemo() {
  const [stepCount, setStepCount] = useState(FULL_STEPS.length);
  const running = stepCount < FULL_STEPS.length;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setStepCount((n) => Math.min(FULL_STEPS.length, n + 1)),
      900,
    );
    return () => window.clearInterval(id);
  }, [running]);

  const activeSteps = FULL_STEPS.slice(0, stepCount).map((s, idx) =>
    running && idx === stepCount - 1 ? { ...s, running: true, ms: undefined } : s,
  );

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3">
      <ReasoningSummary
        data={{
          steps: activeSteps,
          models: BASIC_MODELS,
          sources: BASIC_SOURCES,
          sourceCount: 24,
        }}
        running={running}
        estimate={11_000}
        agent={{ id: "reasoning-core" }}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>点击阶段锁定高亮、点击模型展开详情，或查看来源与步骤清单</span>
        <button
          type="button"
          onClick={() => setStepCount(running ? FULL_STEPS.length : 2)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
        >
          {running ? <RotateCcw className="size-3" /> : <Play className="size-3" />}
          <span>{running ? "跳过至完成" : "回放流式推理"}</span>
        </button>
      </div>
    </div>
  );
}
