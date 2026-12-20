"use client";

import { DecisionTable, type DecisionRequest } from "@matt-ui/ui";
import { useState } from "react";
import { REFUND_AGENT, REFUND_INPUTS, REFUND_OUTPUTS, REFUND_REQUESTS, REFUND_RULES } from "./data";

export default function DecisionTableBasicDemo() {
  const [request, setRequest] = useState<DecisionRequest>(REFUND_REQUESTS[0]!);
  const pick = (id: string) => {
    const next = REFUND_REQUESTS.find((item) => item.id === id);
    if (next) setRequest(next);
  };
  return (
    <div className="mx-auto w-full max-w-[756px]">
      <DecisionTable
        name="Refund approval"
        version="v3"
        hitPolicy="F"
        agent={REFUND_AGENT}
        data={{
          inputs: REFUND_INPUTS,
          outputs: REFUND_OUTPUTS,
          rules: REFUND_RULES,
          request,
          history: REFUND_REQUESTS,
        }}
        onPick={pick}
        pace={420}
      />
    </div>
  );
}
