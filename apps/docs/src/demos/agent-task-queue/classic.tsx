"use client";

import { AgentTaskQueue, type TaskQueueJob } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_TASK_QUEUE_SINGLE_SAMPLE, INITIAL_QUEUE_JOBS, LUMEN_QUEUE_AGENT } from "./data";

export default function AgentTaskQueueClassicDemo() {
  const [jobs, setJobs] = useState<readonly TaskQueueJob[]>(INITIAL_QUEUE_JOBS);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 默认展开态（支持插队与移除）
        </span>
        <AgentTaskQueue
          agent={LUMEN_QUEUE_AGENT}
          jobs={jobs}
          completedToday={11}
          surface="classic"
          defaultOpen
          onJobsChange={setJobs}
        />
      </div>
      <div className="flex w-full max-w-[360px] flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 单任务只读态（无等待项自动隐藏展开按钮）
        </span>
        <AgentTaskQueue data={AGENT_TASK_QUEUE_SINGLE_SAMPLE} surface="classic" />
      </div>
    </div>
  );
}
