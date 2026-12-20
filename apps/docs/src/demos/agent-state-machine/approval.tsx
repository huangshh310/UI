"use client";

import { AgentStateMachine } from "@matt-ui/ui";
import { useState } from "react";
import { APPROVAL_STATES, APPROVAL_TRANSITIONS } from "./data";

export default function AgentStateMachineApproval() {
  const [current, setCurrent] = useState("wait");
  return (
    <div className="mx-auto w-full max-w-[650px]">
      <AgentStateMachine
        title="发布审批"
        data={{
          states: APPROVAL_STATES.map((s) => (s.id === current ? { ...s, visits: 1 } : s)),
          transitions: APPROVAL_TRANSITIONS.map((edge) =>
            edge.to === current ? { ...edge, count: 1 } : edge,
          ),
          current,
        }}
        onApprove={() => setCurrent("deploy")}
        onReject={() => setCurrent("stop")}
      />
      <button
        type="button"
        className="mt-4 cursor-pointer rounded-md bg-muted px-3 py-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground"
        disabled={current === "wait"}
        onClick={() => setCurrent("wait")}
      >
        重置审批
      </button>
    </div>
  );
}
