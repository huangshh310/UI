"use client";

import { WorkflowRunTimeline, type WorkflowRun } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { TIMELINE_BASE_MS, TIMELINE_BASIC_RUNS, TIMELINE_DAY_MS } from "./data";

export default function WorkflowRunTimelineBasic() {
  const [shiftDays, setShiftDays] = useState(0);
  const [nowOffset, setNowOffset] = useState(2.25);
  const [activeRun, setActiveRun] = useState<WorkflowRun | null>(null);
  const from = TIMELINE_BASE_MS + shiftDays * TIMELINE_DAY_MS;
  const to = from + TIMELINE_DAY_MS * 4;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowOffset((prev) => (prev >= 2.55 ? 2.05 : +(prev + 0.04).toFixed(2)));
    }, 1200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <WorkflowRunTimeline
        data={{
          from,
          to,
          now: TIMELINE_BASE_MS + TIMELINE_DAY_MS * nowOffset,
          runs: TIMELINE_BASIC_RUNS,
        }}
        onOpen={setActiveRun}
        onShift={(dir) => setShiftDays((d) => d + dir)}
        title="自动化工作流时间轴"
      />
      {activeRun ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          当前聚焦工作流运行：{activeRun.label}（{activeRun.id}）
        </p>
      ) : null}
    </div>
  );
}
