"use client";

import { AgentOverlapMap } from "@matt-ui/motion";
import { toAgentOverlapMapData, WORKSPACE_OVERLAP_RESPONSE } from "./data";

export default function AgentOverlapMapAdapterDemo() {
  return (
    <div className="w-full max-w-[920px]">
      <AgentOverlapMap
        title="分支冲突扫描"
        data={WORKSPACE_OVERLAP_RESPONSE}
        adapter={toAgentOverlapMapData}
        labels={{
          severityHigh: "阻断",
          severityMedium: "警告",
          severityLow: "提示",
        }}
      />
    </div>
  );
}
