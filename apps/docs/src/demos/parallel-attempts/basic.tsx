"use client";

import { ParallelAttempts } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { buildAttemptsAt } from "./data";

export default function ParallelAttemptsBasicDemo() {
  const [tick, setTick] = useState(100);
  const [runKey, setRunKey] = useState(0);
  const [manualPick, setManualPick] = useState<string | null>(null);

  useEffect(() => {
    if (tick >= 100) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= 100 ? 100 : prev + 5));
    }, 120);
    return () => window.clearInterval(timer);
  }, [tick]);

  const replay = () => {
    setRunKey((k) => k + 1);
    setTick(12);
    setManualPick(null);
  };

  const pickedLabel = tick < 100 ? "运行中…" : (manualPick ?? "GPT-5.5");

  return (
    <div className="mx-auto flex w-full max-w-[660px] flex-col gap-3">
      <ParallelAttempts
        key={runKey}
        task="修复不稳定的结账测试"
        data={buildAttemptsAt(tick)}
        onPick={(attempt) => setManualPick(attempt.name)}
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>当前采用：{pickedLabel}</span>
        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          重放并行竞速
        </button>
      </div>
    </div>
  );
}
