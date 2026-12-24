"use client";

import { AgentTaskCard } from "@matt-ui/motion";
import { buildTaskDemoData } from "./data";

const FOLDED_DATA = buildTaskDemoData(1);
const EXPANDED_DATA = buildTaskDemoData(2);

export default function AgentTaskCardClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-wrap items-start justify-center gap-6 p-4">
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">折叠双行卡片（点击展开）</span>
        <AgentTaskCard data={FOLDED_DATA} surface="classic" />
      </div>
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Classic 展开分叉态</span>
        <AgentTaskCard data={EXPANDED_DATA} surface="classic" defaultOpen />
      </div>
    </div>
  );
}
