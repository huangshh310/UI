"use client";

import { ApprovalGates, type ApprovalGate, type GateDecision } from "@matt-ui/ui";
import { useState } from "react";
import { PRICING_RELEASE_GATES } from "./data";

export default function ApprovalGatesBasic() {
  const [gates, setGates] = useState<ApprovalGate[]>(PRICING_RELEASE_GATES);
  const [log, setLog] = useState("");

  function decide(id: string, decision: GateDecision, value?: string) {
    const names = { approved: "批准", edited: "修改后批准", rejected: "拒绝" } as const;
    setGates((prev) =>
      prev.map((gate) =>
        gate.id === id ? { ...gate, status: decision, note: value ?? gate.note } : gate,
      ),
    );
    setLog(`${names[decision]} ${id}${value ? `：${value.slice(0, 24)}` : ""}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-2">
      <ApprovalGates data={gates} task="上线新价格页" live onDecide={decide} />
      <output className="px-1 text-[12px] text-muted-foreground">{log}</output>
    </div>
  );
}
