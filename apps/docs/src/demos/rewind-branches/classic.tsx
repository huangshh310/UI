"use client";

import { RewindBranches } from "@matt-ui/motion";
import { REWIND_DEMO_BRANCHES } from "./data";

export default function RewindBranchesClassic() {
  return (
    <RewindBranches
      surface="classic"
      title="计费表结构迁移"
      agentId="migrator"
      data={REWIND_DEMO_BRANCHES}
      contextLimit={200_000}
      autoPlay={false}
    />
  );
}
