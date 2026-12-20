"use client";

import { AgentTimeSplit } from "@matt-ui/ui";
import { Workflow } from "lucide-react";
import { COMPACT_SLICES } from "./data";

export default function AgentTimeSplitCompact() {
  return (
    <AgentTimeSplit
      className="mx-auto max-w-[360px]"
      title="自动化测试"
      icon={<Workflow />}
      data={COMPACT_SLICES}
      ticks={36}
      formatValue={(ms) => `${ms / 1000} 秒`}
    />
  );
}
