"use client";

import { AgentIsland, type IslandStatus } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { LOGOUT_DEBUG_AGENT, LOGOUT_DEBUG_STEPS, LOGOUT_DEBUG_SUMMARY } from "./data";

const SECONDS_PER_STEP = 2;
const TOTAL_WORK_SECONDS = LOGOUT_DEBUG_STEPS.length * SECONDS_PER_STEP;
const DONE_HOLD_SECONDS = 3;

interface LoopState {
  status: IslandStatus;
  tick: number;
}

function advanceLoop(prev: LoopState): LoopState {
  if (prev.status === "paused" || prev.status === "idle") return prev;
  const nextTick = prev.tick + 1;
  if (prev.status === "working" && nextTick >= TOTAL_WORK_SECONDS) {
    return { status: "done", tick: TOTAL_WORK_SECONDS };
  }
  if (prev.status === "done" && nextTick >= TOTAL_WORK_SECONDS + DONE_HOLD_SECONDS) {
    return { status: "working", tick: 0 };
  }
  return { status: prev.status, tick: nextTick };
}

export default function AgentIslandBasicDemo() {
  const [loop, setLoop] = useState<LoopState>({ status: "working", tick: 4 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLoop((prev) => advanceLoop(prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stepCount =
    loop.status === "idle"
      ? 0
      : Math.min(LOGOUT_DEBUG_STEPS.length, Math.floor(loop.tick / SECONDS_PER_STEP) + 1);
  const visibleSteps = LOGOUT_DEBUG_STEPS.slice(0, stepCount);
  const progress =
    loop.status === "done"
      ? 1
      : loop.status === "idle"
        ? undefined
        : Math.min(0.98, (loop.tick + 1) / TOTAL_WORK_SECONDS);
  const elapsed = Math.min(loop.tick, TOTAL_WORK_SECONDS);

  return (
    <div className="flex min-h-[280px] w-full flex-col items-center justify-start gap-4 pt-6 pb-4">
      <AgentIsland
        agent={LOGOUT_DEBUG_AGENT}
        steps={visibleSteps}
        runStatus={loop.status}
        progress={progress}
        elapsed={elapsed}
        summary={LOGOUT_DEBUG_SUMMARY}
        onPauseChange={(paused) =>
          setLoop((prev) => ({ ...prev, status: paused ? "paused" : "working" }))
        }
        onStop={() => setLoop({ status: "idle", tick: 0 })}
      />
      {loop.status === "idle" ? (
        <Button size="sm" variant="outline" onClick={() => setLoop({ status: "working", tick: 0 })}>
          重新运行排查任务
        </Button>
      ) : null}
    </div>
  );
}
