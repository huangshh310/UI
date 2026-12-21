"use client";

import { AgentCircuit } from "@matt-ui/motion";
import { FAILED_REFUND_CIRCUIT } from "./data";

export default function AgentCircuitClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <AgentCircuit surface="classic" data={FAILED_REFUND_CIRCUIT} at={4680} />
    </div>
  );
}
