"use client";

import { AgentCheckpoints, type Checkpoint } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { PRICING_INITIAL_CHECKPOINTS, PRICING_RETRY_STEPS } from "./data";

const append = (points: Checkpoint[], parent: string, step: number): Checkpoint[] => {
  const last = points.at(-1)!;
  const { ms, ...details } = PRICING_RETRY_STEPS[step]!;
  const next = points.slice();
  if (last.status === "running") next[next.length - 1] = { ...last, status: "stopped" };
  next.push({
    ...details,
    id: String(points.length + 1),
    parent,
    at: last.at! + ms,
    status: "running",
  });
  return next;
};

interface Run {
  points: Checkpoint[];
  step: number;
}

const advance = ({ points, step }: Run): Run => {
  if (step < -1) {
    return { points: PRICING_INITIAL_CHECKPOINTS.slice(0, points.length + 1), step: step + 1 };
  }
  if (step === -1) return { points: append(points, "4", 0), step: 0 };
  const done = points.slice();
  const last = points.at(-1)!;
  done[done.length - 1] = { ...last, status: "done" };
  const next = step + 1;
  return {
    points: next === PRICING_RETRY_STEPS.length ? done : append(done, last.id, next),
    step: next,
  };
};

const START_RUN: Run = {
  points: PRICING_INITIAL_CHECKPOINTS.slice(0, 1),
  step: -PRICING_INITIAL_CHECKPOINTS.length,
};

export default function AgentCheckpointsBasic() {
  const [run, setRun] = useState<Run>(START_RUN);
  useEffect(() => {
    if (run.step === PRICING_RETRY_STEPS.length) return;
    const skip = run === START_RUN && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        if (!skip) return setRun(advance);
        let completed: Run = { points: PRICING_INITIAL_CHECKPOINTS, step: -1 };
        while (completed.step < PRICING_RETRY_STEPS.length) completed = advance(completed);
        setRun(completed);
      },
      skip ? 0 : run.step < -1 ? 750 : 1500,
    );
    return () => clearTimeout(timer);
  }, [run]);

  const rewind = (point: Checkpoint) =>
    setRun((previous) => ({ points: append(previous.points, point.id, 0), step: 0 }));

  return (
    <AgentCheckpoints
      className="max-w-[480px]"
      task="发布定价页"
      data={run.points}
      formatValue={(amount) => `$${amount.toFixed(2)}`}
      onRewind={rewind}
    />
  );
}
