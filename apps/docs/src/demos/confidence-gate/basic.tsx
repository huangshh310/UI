"use client";

import { ConfidenceGate, type ConfidenceGateDecision } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useCallback, useEffect, useState } from "react";
import {
  CONFIDENCE_GATE_INITIAL_DECISIONS,
  CONFIDENCE_GATE_SAMPLE_DATA,
  CONFIDENCE_GATE_STREAM_EVENTS,
} from "./data";

const INITIAL_THRESHOLD = 0.85;

function useLiveDecisionStream(streaming: boolean) {
  const [decisions, setDecisions] = useState<readonly ConfidenceGateDecision[]>(
    CONFIDENCE_GATE_INITIAL_DECISIONS,
  );
  const [cursor, setCursor] = useState<number>(0);

  useEffect(() => {
    if (!streaming) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        const tpl = CONFIDENCE_GATE_STREAM_EVENTS[prev % CONFIDENCE_GATE_STREAM_EVENTS.length];
        if (tpl) {
          const item: ConfidenceGateDecision = { ...tpl, id: `cg-live-${prev + 1}` };
          setDecisions((list) => [...list, item].slice(-80));
        }
        return prev + 1;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [streaming]);

  const resetStream = useCallback(() => {
    setDecisions(CONFIDENCE_GATE_INITIAL_DECISIONS);
    setCursor(0);
  }, []);

  return { decisions, cursor, resetStream };
}

export default function ConfidenceGateBasicDemo() {
  const [threshold, setThreshold] = useState<number>(INITIAL_THRESHOLD);
  const [streaming, setStreaming] = useState<boolean>(true);
  const { decisions, cursor, resetStream } = useLiveDecisionStream(streaming);

  const handleReset = useCallback(() => {
    resetStream();
    setThreshold(INITIAL_THRESHOLD);
  }, [resetStream]);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col items-center gap-3 p-2">
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          当前阈值 <strong className="font-mono text-foreground">{threshold.toFixed(2)}</strong> ·
          可在直方图内拖拽或使用方向键微调（已接收 {cursor} 条新事件）
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setStreaming((prev) => !prev)}>
            {streaming ? "暂停流转" : "恢复流转"}
          </Button>
          <Button size="sm" variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>
      </div>

      <ConfidenceGate
        data={{ ...CONFIDENCE_GATE_SAMPLE_DATA, decisions }}
        threshold={threshold}
        onThresholdChange={setThreshold}
      />
    </div>
  );
}
