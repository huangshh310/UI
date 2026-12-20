"use client";

import { AgentTiming } from "@matt-ui/ui";
import { NIGHTLY_INDEX_DATA } from "./data";

export default function AgentTimingCompleted() {
  return (
    <AgentTiming className="mx-auto max-w-[720px]" title="夜间索引重建" data={NIGHTLY_INDEX_DATA} />
  );
}
