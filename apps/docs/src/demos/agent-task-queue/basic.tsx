"use client";

import { AgentTaskQueue, type TaskQueueJob } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { INITIAL_QUEUE_JOBS, LUMEN_QUEUE_AGENT, REPLENISH_QUEUE_POOL } from "./data";

const TICK_MS = 160;
const PROGRESS_STEP = 0.04;
const DONE_HOLD_TICKS = 7;

interface QueueLoopState {
  jobs: readonly TaskQueueJob[];
  completedToday: number;
  progress: number;
  elapsedSec: number;
  doneTicks: number;
  poolCursor: number;
}

function advanceQueueLoop(prev: QueueLoopState): QueueLoopState {
  if (prev.jobs.length === 0) return prev;
  if (prev.progress < 1) {
    return {
      ...prev,
      progress: Math.min(1, Number((prev.progress + PROGRESS_STEP).toFixed(3))),
      elapsedSec: prev.elapsedSec + TICK_MS / 1000,
    };
  }
  if (prev.doneTicks < DONE_HOLD_TICKS) {
    return { ...prev, doneTicks: prev.doneTicks + 1 };
  }
  const template = REPLENISH_QUEUE_POOL[prev.poolCursor % REPLENISH_QUEUE_POOL.length];
  const nextJob: TaskQueueJob = {
    ...(template ?? {
      title: "巡检定时回调重试队列",
      description: "核查过去两小时超时失败的回调事件并安排补偿投递。",
      icon: "terminal",
      durationSec: 36,
      toolCount: 3,
    }),
    id: `job-replenish-${prev.poolCursor + 1}`,
  };
  return {
    jobs: [...prev.jobs.slice(1), nextJob],
    completedToday: prev.completedToday + 1,
    progress: 0.08,
    elapsedSec: 1,
    doneTicks: 0,
    poolCursor: prev.poolCursor + 1,
  };
}

export default function AgentTaskQueueBasicDemo() {
  const [held, setHeld] = useState(false);
  const [loop, setLoop] = useState<QueueLoopState>({
    jobs: INITIAL_QUEUE_JOBS,
    completedToday: 11,
    progress: 0.42,
    elapsedSec: 22,
    doneTicks: 0,
    poolCursor: 0,
  });

  useEffect(() => {
    if (held) return;
    const timer = window.setInterval(() => {
      setLoop((prev) => advanceQueueLoop(prev));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [held]);

  const liveJobs = loop.jobs.map((job, idx) =>
    idx === 0
      ? { ...job, progress: loop.progress, durationSec: Math.max(1, Math.round(loop.elapsedSec)) }
      : job,
  );

  return (
    <div className="flex min-h-[260px] w-full items-start justify-center px-4 py-6">
      <AgentTaskQueue
        agent={LUMEN_QUEUE_AGENT}
        jobs={liveJobs}
        completedToday={loop.completedToday}
        onJobsChange={(nextJobs) => setLoop((prev) => ({ ...prev, jobs: nextJobs }))}
        onHoldChange={setHeld}
      />
    </div>
  );
}
