"use client";

import { AgentTimeSplit } from "@matt-ui/ui";
import { Workflow } from "lucide-react";

const slices = [
  { id: "run", label: "执行", ms: 343_000, color: "var(--ui-success)" },
  { id: "tools", label: "调用", ms: 88_000, color: "var(--ui-info)" },
  { id: "retry", label: "重试", ms: 2_000, color: "var(--ui-warning)" },
];

export function AgentTimeSplitCompact() {
  return (
    <AgentTimeSplit
      className="mx-auto max-w-[360px]"
      title="自动化测试"
      icon={<Workflow />}
      slices={slices}
      ticks={36}
      formatDuration={(ms) => `${ms / 1000} 秒`}
    />
  );
}
