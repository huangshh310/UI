"use client";

import { RewindBranches } from "@matt-ui/motion";
import { rewindDemoBranches } from "./basic";

export function RewindBranchesClassic() {
  return (
    <RewindBranches
      surface="classic"
      title="计费表结构迁移"
      agentId="migrator"
      branches={rewindDemoBranches}
      contextLimit={200_000}
      autoPlay={false}
    />
  );
}
