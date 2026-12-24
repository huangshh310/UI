"use client";

import { AgentGroup } from "@matt-ui/motion";
import { AGENT_GROUP_LARGE_DATA, AGENT_GROUP_SAMPLE_DATA } from "./data";

export default function AgentGroupClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex flex-col items-start gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">折叠胶囊态（点击展开）</span>
        <AgentGroup data={AGENT_GROUP_SAMPLE_DATA} surface="classic" />
      </div>
      <div className="flex flex-col items-start gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 展开态（10 名子智能体滚动树）
        </span>
        <AgentGroup data={AGENT_GROUP_LARGE_DATA} surface="classic" defaultOpen />
      </div>
    </div>
  );
}
