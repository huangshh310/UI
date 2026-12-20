"use client";

import { ApprovalGates, type ApprovalGate, type GateDecision } from "@matt-ui/ui";
import { useState } from "react";
import { CANARY_RELEASE_GATES } from "./data";

export default function ApprovalGatesLive() {
  const [gates, setGates] = useState<ApprovalGate[]>(CANARY_RELEASE_GATES);

  const handleDecide = (id: string, decision: GateDecision, value?: string) => {
    setGates((prev) =>
      prev.map((gate) =>
        gate.id === id ? { ...gate, status: decision, note: value ?? gate.note } : gate,
      ),
    );
  };

  const hasOpen = gates.some((gate) => gate.status === "open");

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <ApprovalGates data={gates} task="灰度发布 2.14.0" live onDecide={handleDecide} />
      {!hasOpen && (
        <button
          type="button"
          onClick={() => setGates(CANARY_RELEASE_GATES)}
          className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-[12px] text-muted-foreground underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          重置待审批状态
        </button>
      )}
    </div>
  );
}
