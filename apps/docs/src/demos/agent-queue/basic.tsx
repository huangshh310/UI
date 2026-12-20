"use client";

import {
  AgentQueue,
  type AgentQueueData,
  type QueueJob,
  type QueueRateLimit,
} from "@matt-ui/motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createInitialQueue, makeJobFromTemplate, QUEUE_SNAPSHOT_TIME, WORKER_POOL } from "./data";

function advanceQueueTick(
  jobs: QueueJob[],
  workerIds: string[],
  nextNow: number,
  nextId: number,
): { jobs: QueueJob[]; doneDelta: number; failedDelta: number } {
  let doneDelta = 0;
  let failedDelta = 0;
  const busyWorkers = new Set<string>();
  const updated = jobs.map((job) => {
    if (job.status !== "running") return job;
    const nextProgress = Math.min(1, (job.progress ?? 0.2) + 0.22);
    if (nextProgress >= 1) {
      const fail = nextId % 19 === 0;
      if (fail) failedDelta += 1;
      else doneDelta += 1;
      return {
        ...job,
        status: fail ? ("failed" as const) : ("done" as const),
        progress: 1,
        endedAt: nextNow,
        error: fail ? "上游接口超时，请稍后重试" : undefined,
      };
    }
    if (job.worker) busyWorkers.add(job.worker);
    return { ...job, progress: nextProgress };
  });
  const free = workerIds.filter((id) => !busyWorkers.has(id));
  const assigned = updated.map((job) => {
    if (job.status !== "queued" || free.length === 0) return job;
    return {
      ...job,
      status: "running" as const,
      worker: free.shift()!,
      startedAt: nextNow,
      progress: 0.08,
    };
  });
  const waiting = assigned.filter((j) => j.status === "queued").length;
  const finalJobs =
    waiting < 14 && (nextId % 2 === 0 || waiting < 5)
      ? [...assigned.slice(-72), makeJobFromTemplate(nextId, `live-${nextId}`, nextNow)]
      : assigned.slice(-72);
  return { jobs: finalJobs, doneDelta, failedDelta };
}

function useQueueDemo() {
  const [init] = useState(() => createInitialQueue(QUEUE_SNAPSHOT_TIME));
  const [jobs, setJobs] = useState<QueueJob[]>(init.jobs);
  const [rateLimits] = useState<QueueRateLimit[]>(init.rateLimits);
  const [now, setNow] = useState(QUEUE_SNAPSHOT_TIME);
  const [workerCount, setWorkerCount] = useState(4);
  const [paused, setPaused] = useState(false);
  const [totals, setTotals] = useState({ done: 137, failed: 3 });
  const seqRef = useRef(100);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const workerIds = WORKER_POOL.slice(0, workerCount).map((w) => w.id);
    const id = window.setInterval(() => {
      seqRef.current += 1;
      setNow((prev) => {
        const nextNow = prev + 900;
        setJobs((cur) => {
          const res = advanceQueueTick(cur, workerIds, nextNow, seqRef.current);
          if (res.doneDelta || res.failedDelta) {
            setTotals((t) => ({
              done: t.done + res.doneDelta,
              failed: t.failed + res.failedDelta,
            }));
          }
          return res.jobs;
        });
        return nextNow;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [paused, workerCount]);

  return { jobs, setJobs, rateLimits, now, workerCount, setWorkerCount, paused, setPaused, totals };
}

export default function AgentQueueBasic() {
  const demo = useQueueDemo();
  const data = useMemo<AgentQueueData>(
    () => ({
      jobs: demo.jobs,
      workers: WORKER_POOL.slice(0, demo.workerCount),
      now: demo.now,
      rateLimits: demo.rateLimits,
      totals: demo.totals,
    }),
    [demo.jobs, demo.workerCount, demo.now, demo.rateLimits, demo.totals],
  );

  return (
    <div className="w-full rounded-2xl bg-muted/35 p-4 sm:p-6">
      <AgentQueue
        title="任务队列"
        name="agent-jobs"
        data={data}
        backpressure={12}
        window={96000}
        paused={demo.paused}
        onPausedChange={demo.setPaused}
        onConcurrencyChange={demo.setWorkerCount}
        minConcurrency={1}
        maxConcurrency={6}
        onPromote={(job) =>
          demo.setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id ? { ...j, priority: "high", enqueuedAt: demo.now - 60000 } : j,
            ),
          )
        }
        onCancel={(job) => demo.setJobs((prev) => prev.filter((j) => j.id !== job.id))}
      />
    </div>
  );
}
