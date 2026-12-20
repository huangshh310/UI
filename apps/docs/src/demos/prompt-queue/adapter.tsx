"use client";

import { PromptQueue } from "@matt-ui/motion";
import { useState } from "react";
import { RAW_QUEUED_TASKS, toPromptQueueItems } from "./data";

export default function PromptQueueAdapterDemo() {
  const [tasks, setTasks] = useState(RAW_QUEUED_TASKS);
  const [paused, setPaused] = useState(false);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PromptQueue
        data={tasks}
        adapter={toPromptQueueItems}
        variant="elevated"
        paused={paused}
        onPausedChange={setPaused}
        onRemove={(id) => setTasks((prev) => prev.filter((item) => item.task_id !== id))}
        onClearAll={() => setTasks([])}
        labels={{
          count: (n) => `${n} queued`,
          statusReady: "Sends automatically once current reply completes",
          statusPaused: "Auto-send paused",
          pause: "Pause",
          resume: "Resume",
          clearAll: "Clear",
          priorityHigh: "Urgent",
          empty: "No queued instructions",
        }}
      />
    </div>
  );
}
