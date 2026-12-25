"use client";

import { ContextRelay } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { CONTEXT_RELAY_STAGES } from "./data";

export default function ContextRelayBasicDemo() {
  const [stageIndex, setStageIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % CONTEXT_RELAY_STAGES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const current = CONTEXT_RELAY_STAGES[stageIndex] ?? CONTEXT_RELAY_STAGES[0]!;

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {CONTEXT_RELAY_STAGES.map((stage, idx) => (
          <Button
            key={stage.id}
            size="sm"
            variant={idx === stageIndex ? "primary" : "outline"}
            onClick={() => {
              setAutoPlay(false);
              setStageIndex(idx);
            }}
          >
            {stage.label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setStageIndex(0);
            setAutoPlay(true);
          }}
        >
          重播
        </Button>
      </div>
      <ContextRelay data={current.data} />
    </div>
  );
}
