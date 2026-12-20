"use client";

import { AgentBoard } from "@matt-ui/ui";
import { useState } from "react";
import { toAgentBoardData, WORKFLOW_TOPOLOGY_RESPONSE } from "./data";

export default function AgentBoardAdapterDemo() {
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  return (
    <div className="w-full max-w-[49rem]">
      <AgentBoard
        title="Delivery Topology"
        data={WORKFLOW_TOPOLOGY_RESPONSE}
        adapter={(res) => {
          const adapted = toAgentBoardData(res);
          return {
            ...adapted,
            projects: adapted.projects.map((project) =>
              approvedIds.includes(project.id) ? { ...project, needs: undefined } : project,
            ),
          };
        }}
        onReview={(project) => setApprovedIds((prev) => [...prev, project.id])}
        labels={{
          rows: { agents: "Agents", projects: "Streams", outputs: "Artifacts" },
          working: "Working",
          idle: "Idle",
          updateCount: (count) => `${count} updates`,
          outputCount: (count) => `${count} items`,
          noUpdates: "No updates yet",
          pendingReview: "Needs review",
          review: "Review",
          reviewAction: (name) => `Review ${name}`,
          requestedConfirm: "requested approval",
        }}
      />
    </div>
  );
}
