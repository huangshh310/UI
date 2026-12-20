"use client";

import { RunControls, type RunQueueItem, type RunStatus } from "@matt-ui/motion";
import { useState } from "react";
import { CLASSIC_ANSWER, CLASSIC_PROMPT, CLASSIC_QUEUE, SQL_AGENT } from "./data";

export default function RunControlsClassic() {
  const [status, setStatus] = useState<RunStatus>("stopped");
  const [queue, setQueue] = useState<RunQueueItem[]>(CLASSIC_QUEUE);
  return (
    <RunControls
      surface="classic"
      agent={SQL_AGENT}
      prompt={CLASSIC_PROMPT}
      answer={status === "idle" ? "" : CLASSIC_ANSWER}
      status={status}
      defaultPermission="edits"
      context={0.84}
      took={6}
      queue={queue}
      onResume={() => setStatus("done")}
      onRetry={() => setStatus("done")}
      onDismiss={() => setStatus("idle")}
      onStop={() => setStatus("stopped")}
      onSend={() => setStatus("done")}
      onQueue={(text) => setQueue((prev) => [...prev, { id: `${Date.now()}`, text }])}
      onUnqueue={(id) => setQueue((prev) => prev.filter((item) => item.id !== id))}
    />
  );
}
