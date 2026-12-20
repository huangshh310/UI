"use client";

import { RewindBranches } from "@matt-ui/motion";
import { useState } from "react";
import { PARALLEL_BRANCHES } from "./data";

export default function RewindBranchesParallel() {
  const [lastRewind, setLastRewind] = useState<string | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-[46.5rem] flex-col gap-2">
      <RewindBranches
        title="订单慢查询策略对比"
        agentId="sql-tuner"
        data={PARALLEL_BRANCHES}
        contextLimit={128_000}
        autoPlay={false}
        onRewind={(branchId, checkpointId) =>
          setLastRewind(`已触发重新分叉：${branchId} @ ${checkpointId}`)
        }
      />
      {lastRewind && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {lastRewind}
        </p>
      )}
    </div>
  );
}
