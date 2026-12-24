"use client";

import { AgentIsland } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_ISLAND_DONE_SAMPLE, AGENT_ISLAND_WORKING_SAMPLE } from "./data";

export default function AgentIslandClassicDemo() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 默认展开态（实时控制面板）
        </span>
        <AgentIsland
          data={{
            ...AGENT_ISLAND_WORKING_SAMPLE,
            runStatus: paused ? "paused" : "working",
          }}
          surface="classic"
          defaultOpen
          onPauseChange={setPaused}
          onStop={() => setPaused(true)}
        />
      </div>
      <div className="flex flex-col items-center gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 已完成态（点击查看历史步骤）
        </span>
        <AgentIsland data={AGENT_ISLAND_DONE_SAMPLE} surface="classic" />
      </div>
    </div>
  );
}
