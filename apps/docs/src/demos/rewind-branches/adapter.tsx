"use client";

import { RewindBranches } from "@matt-ui/motion";
import { TRACE_RUN_PAYLOADS, toRewindBranches } from "./data";

export default function RewindBranchesAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[46.5rem]">
      <RewindBranches
        title="Schema Migration Trace"
        agentId="trace-agent"
        data={TRACE_RUN_PAYLOADS}
        adapter={toRewindBranches}
        autoPlay={false}
        contextLimit={128_000}
        onRewind={() => {}}
        labels={{
          passedAfterRewinds: (count) => `Passed after ${count} rewinds`,
          contextWindowTitle: "Context window",
          onlyWinning: "Winning path",
          totalDropped: (v) => `Dropped ${v}`,
          limitLabel: (v) => `${v} limit`,
          rerunFromCheckpoint: "Rerun from checkpoint",
        }}
      />
    </div>
  );
}
