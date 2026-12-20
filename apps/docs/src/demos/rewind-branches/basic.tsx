"use client";

import { RewindBranches } from "@matt-ui/motion";
import { useState } from "react";
import { REWIND_DEMO_BRANCHES } from "./data";

export default function RewindBranchesBasic() {
  const [forkNote, setForkNote] = useState<string | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-[46.5rem] flex-col gap-2">
      <RewindBranches
        title="计费表结构迁移"
        agentId="migrator"
        data={REWIND_DEMO_BRANCHES}
        contextLimit={200_000}
        defaultSpeed={4}
        onRewind={(branchId, checkpointId) =>
          setForkNote(`已请求从分支 ${branchId} 的检查点 ${checkpointId} 重新分叉执行`)
        }
      />
      {forkNote && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {forkNote}
        </p>
      )}
    </div>
  );
}
