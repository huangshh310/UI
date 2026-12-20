"use client";

import { RunningNow } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_JOBS_RESPONSE, toRunningTasks } from "./data";

export default function RunningNowAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto flex min-h-[24rem] w-full max-w-[36rem] flex-col gap-2">
      <div className="flex justify-end rounded-xl bg-card px-3.5 py-2.5 ring-1 ring-border shadow-xs">
        <RunningNow
          defaultOpen
          data={AGENT_JOBS_RESPONSE}
          adapter={toRunningTasks}
          onOpen={(id) => setMessage(`Open job ${id}`)}
          labels={{
            heading: "Background jobs",
            running: "running",
            needsYou: "need you",
            paused: "paused",
            done: "done",
            idle: "Idle",
            open: "Open",
            openAll: "All jobs",
            pauseAction: "Pause",
            resumeAction: "Resume",
          }}
        />
      </div>
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
