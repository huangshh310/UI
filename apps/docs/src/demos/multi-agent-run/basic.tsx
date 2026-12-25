"use client";

import { MultiAgentRun } from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { buildSpringLaunchSnapshot, SPRING_LAUNCH_FINAL_TICK } from "./data";

const TICK_INTERVAL_MS = 260;

export default function MultiAgentRunBasicDemo() {
  const [tick, setTick] = useState(0);
  const [stopped, setStopped] = useState(false);

  const running = !stopped && tick < SPRING_LAUNCH_FINAL_TICK;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= SPRING_LAUNCH_FINAL_TICK ? prev : prev + 1));
    }, TICK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  const data = useMemo(() => buildSpringLaunchSnapshot(tick, stopped), [tick, stopped]);

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center px-4 py-6">
      <MultiAgentRun
        data={data}
        onStop={() => setStopped(true)}
        onRestart={() => {
          setStopped(false);
          setTick(0);
        }}
      />
    </div>
  );
}
