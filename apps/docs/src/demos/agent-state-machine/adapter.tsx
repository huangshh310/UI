"use client";

import { AgentStateMachine } from "@matt-ui/ui";
import { useState } from "react";
import {
  toAgentStateMachineData,
  WORKFLOW_ENGINE_RESPONSE,
  type WorkflowEngineResponse,
} from "./data";

export default function AgentStateMachineAdapterDemo() {
  const [response, setResponse] = useState<WorkflowEngineResponse>(WORKFLOW_ENGINE_RESPONSE);

  return (
    <AgentStateMachine
      className="mx-auto w-full max-w-[680px]"
      title="Canary Rollout State Machine"
      data={response}
      adapter={toAgentStateMachineData}
      onApprove={() =>
        setResponse((prev) => ({
          ...prev,
          activeStage: "shipped",
          stages: prev.stages.map((stage) =>
            stage.key === "shipped" ? { ...stage, hits: 1 } : stage,
          ),
          edges: prev.edges.map((edge) =>
            edge.target === "shipped" ? { ...edge, traversals: 1 } : edge,
          ),
        }))
      }
      labels={{
        unreached: "Unreached",
        currentState: "Current",
        currentBadge: "Active",
        runningState: (label) => `Running · ${label}`,
        totalTransitions: (count) => `${count} transitions`,
        badgeState: "State",
        badgeTransition: "Transition",
        statCount: "Count",
        statShare: "Share",
        statDuration: "Duration",
        statVisits: "Visits",
        emptyValue: "—",
        approve: "Approve",
        reject: "Reject",
        closeDetail: "Close",
        durationSeconds: (s) => `${s}s`,
        durationMinutes: (m, s) => `${m}m ${s}s`,
      }}
    />
  );
}
