"use client";

import { TaintFlow } from "@matt-ui/motion";
import { TRACE_API_RESPONSE, toTaintFlow } from "./data";

export default function TaintFlowAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TaintFlow
        data={TRACE_API_RESPONSE}
        adapter={toTaintFlow}
        title="Taint trace"
        labels={{
          taintedFrom: (step) => `Tainted since step ${step}`,
          badgeBlocked: "Blocked",
          badgeTainted: "Tainted",
          badgeClean: "Clean",
          stepSuffix: (step) => `, step ${step}`,
          blockedSuffix: ", blocked by guard",
          taintedSuffix: ", tainted",
          detailHeading: (step, from, to) => `Step ${step} · ${from} → ${to}`,
          taintSource: (step, source) => `Taint source: step ${step} · ${source}`,
          closeDetail: "Close step detail",
          region: "Taint propagation sequence",
        }}
      />
    </div>
  );
}
