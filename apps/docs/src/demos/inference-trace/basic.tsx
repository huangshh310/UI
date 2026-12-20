"use client";

import { InferenceTrace } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import {
  buildLlamaSteps,
  computeLlamaMetrics,
  LLAMA_FIRST_TOKEN_MS,
  LLAMA_TOTAL_MS,
  LlamaMark,
} from "./data";

type DemoMode = "done" | "generating" | "playing";

const MODE_BTN_CLASS =
  "cursor-pointer rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground";

const TraceModeControls = ({
  mode,
  onSelectDone,
  onSelectGenerating,
  onReplay,
}: {
  mode: DemoMode;
  onSelectDone: () => void;
  onSelectGenerating: () => void;
  onReplay: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-center gap-1.5">
    <button
      type="button"
      onClick={onSelectDone}
      data-active={mode === "done"}
      className={MODE_BTN_CLASS}
    >
      已完成
    </button>
    <button
      type="button"
      onClick={onSelectGenerating}
      data-active={mode === "generating"}
      className={MODE_BTN_CLASS}
    >
      生成中 2.65 s
    </button>
    <button
      type="button"
      onClick={onReplay}
      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
    >
      <RotateCcw className="size-3" aria-hidden="true" />
      <span>重播推理</span>
    </button>
  </div>
);

export default function InferenceTraceBasicDemo() {
  const [mode, setMode] = useState<DemoMode>("done");
  const [nowMs, setNowMs] = useState(LLAMA_TOTAL_MS);

  useEffect(() => {
    if (mode !== "playing") return;
    let rafId = 0;
    const startAt = performance.now();
    const tick = (ts: number) => {
      const elapsed = Math.min(LLAMA_TOTAL_MS, Math.round((ts - startAt) * 1.4));
      setNowMs(elapsed);
      if (elapsed < LLAMA_TOTAL_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        setMode("done");
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const metrics = computeLlamaMetrics(nowMs);
  return (
    <div className="flex w-full flex-col items-center gap-3 py-2">
      <InferenceTrace
        surface="clean"
        model={{ name: "Llama 3.1 8B", detail: "Q4_K_M · MacBook Pro M3 Max", icon: <LlamaMark /> }}
        steps={buildLlamaSteps(nowMs)}
        now={nowMs}
        span={6000}
        firstToken={LLAMA_FIRST_TOKEN_MS}
        tokens={metrics.tokens}
        speed={metrics.speed}
      />
      <TraceModeControls
        mode={mode}
        onSelectDone={() => {
          setMode("done");
          setNowMs(LLAMA_TOTAL_MS);
        }}
        onSelectGenerating={() => {
          setMode("generating");
          setNowMs(2650);
        }}
        onReplay={() => {
          setNowMs(0);
          setMode("playing");
        }}
      />
    </div>
  );
}
