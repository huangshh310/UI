"use client";

import { AgentOverlapMap } from "@matt-ui/motion";
import { OVERLAP_MAP_DATA } from "./data";

export default function AgentOverlapMapBasic() {
  return (
    <div className="w-full rounded-2xl bg-muted/35 p-4 sm:p-6">
      <AgentOverlapMap title="智能体冲突图谱" data={OVERLAP_MAP_DATA} height={320} />
    </div>
  );
}
