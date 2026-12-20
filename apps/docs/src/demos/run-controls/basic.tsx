"use client";

import { RunControls, type RunQueueItem, type RunStatus } from "@matt-ui/motion";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type DemoTurnState,
  FOLLOWUP_ANSWER,
  FULL_ANSWER,
  INITIAL_QUEUE,
  INITIAL_TURN,
  PLANNER_AGENT,
} from "./data";

function useDemoLoop(
  status: RunStatus,
  queueLen: number,
  onTick: () => void,
  onDequeue: () => void,
) {
  useEffect(() => {
    if (status !== "running") return;
    const timer = window.setInterval(onTick, 140);
    return () => window.clearInterval(timer);
  }, [status, onTick]);

  useEffect(() => {
    if (status !== "done" || queueLen === 0) return;
    const timer = window.setTimeout(onDequeue, 1200);
    return () => window.clearTimeout(timer);
  }, [status, queueLen, onDequeue]);
}

export default function RunControlsBasic() {
  const [turn, setTurn] = useState<DemoTurnState>(INITIAL_TURN);
  const [queue, setQueue] = useState<RunQueueItem[]>(INITIAL_QUEUE);
  const seqRef = useRef(1);

  const startTurn = useCallback((prompt: string, target: string) => {
    setTurn({ prompt, target, cursor: 0, status: "running", steers: [], took: 0 });
  }, []);

  const tick = useCallback(() => {
    setTurn((t) =>
      t.cursor >= t.target.length
        ? { ...t, status: "done" }
        : { ...t, cursor: Math.min(t.target.length, t.cursor + 3), took: t.took + 0.14 },
    );
  }, []);

  const dequeue = useCallback(() => {
    setQueue((prev) => {
      const [head, ...rest] = prev;
      if (head) startTurn(head.text, FOLLOWUP_ANSWER);
      return rest;
    });
  }, [startTurn]);

  useDemoLoop(turn.status, queue.length, tick, dequeue);

  return (
    <RunControls
      agent={PLANNER_AGENT}
      prompt={turn.prompt}
      answer={turn.target.slice(0, turn.cursor)}
      status={turn.status}
      steers={turn.steers}
      queue={queue}
      context={Math.min(0.92, 0.34 + (turn.cursor / Math.max(1, turn.target.length)) * 0.24)}
      took={Math.max(1, Math.round(turn.took))}
      onStop={() => setTurn((t) => ({ ...t, status: "stopped" }))}
      onResume={() => setTurn((t) => ({ ...t, status: "running" }))}
      onRetry={() => startTurn(turn.prompt ?? INITIAL_TURN.prompt!, turn.target)}
      onDismiss={() =>
        setTurn({ target: FULL_ANSWER, cursor: 0, status: "idle", steers: [], took: 0 })
      }
      onSend={(text) => startTurn(text, FULL_ANSWER)}
      onSteer={(text) => setTurn((t) => ({ ...t, steers: [...t.steers, { at: t.cursor, text }] }))}
      onQueue={(text) => setQueue((p) => [...p, { id: `q-${++seqRef.current}`, text }])}
      onUnqueue={(id) => setQueue((p) => p.filter((item) => item.id !== id))}
    />
  );
}
