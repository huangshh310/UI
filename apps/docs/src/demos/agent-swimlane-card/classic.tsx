"use client";

import { AgentSwimlaneCard } from "@matt-ui/motion";
import { SWIMLANE_DEMO_DATA } from "./data";

export default function AgentSwimlaneCardClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-wrap items-start justify-center gap-6 p-4">
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">折叠双行卡片（点击展开）</span>
        <AgentSwimlaneCard data={SWIMLANE_DEMO_DATA} surface="classic" time={16} />
      </div>
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Classic 展开多泳道态</span>
        <AgentSwimlaneCard data={SWIMLANE_DEMO_DATA} surface="classic" defaultOpen time={23} />
      </div>
    </div>
  );
}
