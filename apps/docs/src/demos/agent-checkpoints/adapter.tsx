"use client";

import { AgentCheckpoints } from "@matt-ui/ui";
import { useState } from "react";
import { SNAPSHOT_HISTORY_RESPONSE, toCheckpoints } from "./data";

export default function AgentCheckpointsAdapterDemo() {
  const [head, setHead] = useState("c4");

  return (
    <div className="w-full max-w-[480px]">
      <AgentCheckpoints
        title="Snapshots"
        task="DB migration"
        data={SNAPSHOT_HISTORY_RESPONSE}
        adapter={toCheckpoints}
        head={head}
        onHeadChange={setHead}
        onRewind={(point) => setHead(point.id)}
        formatValue={(amount) => `$${amount.toFixed(2)}`}
        formatDate={(ms) => `${Math.round(ms / 1000)}s`}
        labels={{
          checkpointCount: (count) => `${count} checkpoints`,
          attemptCount: (attempts) => `${attempts} attempts`,
          attemptBadge: (attempt) => `Try ${attempt}`,
          fileCount: (count) => `${count} files`,
          rewind: "Rewind",
          statuses: { done: "Done", running: "Running", failed: "Failed", stopped: "Stopped" },
          currentPosition: "Current",
          currentPath: "Active path",
          historyBranch: "History",
          rowAnnouncement: (attempt, statusText, pathText) =>
            `Attempt ${attempt}, ${statusText ? `${statusText}, ` : ""}${pathText}`,
        }}
      />
    </div>
  );
}
