"use client";

import { AgentLoop, type AgentLoopData } from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { DEV_LOOP_DATA } from "./data";
import { GitHubLogo } from "./marks";

export default function AgentLoopBasic() {
  const [progress, setProgress] = useState(0.4);

  useEffect(() => {
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((value) => (value >= 0.92 ? 0.22 : Math.round((value + 0.08) * 100) / 100));
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);

  const data = useMemo<AgentLoopData>(
    () => ({
      ...DEV_LOOP_DATA,
      steps: DEV_LOOP_DATA.steps.map((step) =>
        step.id === "build" ? { ...step, progress } : step,
      ),
    }),
    [progress],
  );

  return (
    <div className="w-full max-w-[860px] rounded-3xl bg-muted/45 p-4 sm:p-6">
      <AgentLoop
        title="Dev loop"
        subtitle="shop · feat/coupons"
        logo={<GitHubLogo />}
        data={data}
      />
    </div>
  );
}
