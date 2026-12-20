"use client";

import { DecisionTable } from "@matt-ui/ui";
import { POLICY_API_RESPONSE, toDecisionTableData } from "./data";

export default function DecisionTableAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[756px]">
      <DecisionTable
        name="实时交易风控"
        data={POLICY_API_RESPONSE}
        adapter={toDecisionTableData}
        pace={0}
        formatValue={(val, input) => (input.id === "score" ? `${String(val)} 分` : String(val))}
        labels={{
          noteColumn: "说明",
          ruleCount: (c) => `${c} 条规则`,
          ruleNumber: (n) => `规则 ${n}`,
          ruleMatched: (n) => `规则 ${n}，命中`,
          ruleMissed: (n) => `规则 ${n}，未命中`,
          ruleMatchesTag: "已命中",
          ruleMissesTag: "未命中",
          matchedSingle: (n) => `规则 ${n}`,
          matchedAnnouncement: (label) => `${label} 已命中`,
          anyCondition: "任意",
        }}
      />
    </div>
  );
}
