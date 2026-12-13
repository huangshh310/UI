"use client";

import { AgentStateMachine, type MachineState, type MachineTransition } from "@matt-ui/ui";
import { useState } from "react";

const states: MachineState[] = [
  { id: "review", label: "审查发布", time: 125000, visits: 1 },
  {
    id: "wait",
    label: "等待审批",
    kind: "waiting",
    visits: 1,
    time: 12000,
    description: "将本次变更发布到测试环境？",
  },
  { id: "deploy", label: "已发布", kind: "final" },
  { id: "stop", label: "已取消", kind: "error" },
];
const routes: MachineTransition[] = [
  { from: "review", to: "wait", label: "检查完成", count: 1 },
  { from: "wait", to: "deploy", label: "批准发布" },
  { from: "wait", to: "stop", label: "取消发布" },
];
export function AgentStateMachineApproval() {
  const [current, setCurrent] = useState("wait");
  return (
    <div className="mx-auto w-full max-w-[650px]">
      <AgentStateMachine
        title="发布审批"
        states={states.map((s) => (s.id === current ? { ...s, visits: 1 } : s))}
        transitions={routes.map((edge) => (edge.to === current ? { ...edge, count: 1 } : edge))}
        current={current}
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
