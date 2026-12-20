"use client";

import { ScheduledRuns } from "@matt-ui/motion";
import { BATCH_JOBS_RESPONSE, toScheduledTasks } from "./data";

export default function ScheduledRunsAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <ScheduledRuns
        title="Batch schedule"
        data={BATCH_JOBS_RESPONSE}
        adapter={toScheduledTasks}
        days={["Mon", "Tue", "Wed"]}
        sessions={["06:00", "13:00", "20:00"]}
        labels={{
          modeGroup: "Scheduling mode",
          auto: "Auto",
          manual: "Manual",
          agentFallback: "Agent",
          agentFilter: "Filter by agent",
          taskCount: (count) => `${count} jobs`,
          pendingQueue: "Queue",
          allScheduled: "Everything is scheduled",
          placeHere: (free) => `Place here (${free}% free)`,
          usageDetail: (usage) => `${usage}% of quota`,
        }}
      />
    </div>
  );
}
