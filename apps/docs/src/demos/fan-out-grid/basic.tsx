"use client";

import { FanoutGrid } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import {
  buildFanoutTasks,
  FANOUT_INITIAL_ELAPSED,
  FANOUT_RESTART_AT,
  FANOUT_WORKERS,
} from "./data";

const TICK_MS = 350;
const INITIAL_STATE = { elapsed: FANOUT_INITIAL_ELAPSED, retried: {} as Record<string, number> };

export default function FanoutGridBasic() {
  const [state, setState] = useState(INITIAL_STATE);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        const next = current.elapsed + TICK_MS;
        return next > FANOUT_RESTART_AT ? INITIAL_STATE : { ...current, elapsed: next };
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
  const tasks = buildFanoutTasks(state.elapsed, state.retried);
  const retryFailed = (ids: string[]) =>
    setState((current) => {
      const retried = { ...current.retried };
      const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const id of ids) retried[id] = current.elapsed - (instant ? 980 : 0);
      return { ...current, retried };
    });
  return (
    <div className="mx-auto w-full max-w-[792px]">
      <FanoutGrid
        data={tasks}
        job="Enrich 240 leads"
        workers={FANOUT_WORKERS}
        now={state.elapsed}
        onRetryFailed={retryFailed}
      />
    </div>
  );
}
