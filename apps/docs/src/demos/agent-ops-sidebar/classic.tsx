"use client";

import { AgentOpsSidebar, type AgentOpsActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_OPS_CLASSIC_DATA } from "./data";

export default function AgentOpsSidebarClassicDemo() {
  const [activeMeta, setActiveMeta] = useState<AgentOpsActiveMeta>({
    kind: "agent",
    label: "发布巡检助手",
  });

  return (
    <div className="mx-auto flex h-[724px] w-full max-w-[780px] gap-2 rounded-2xl border border-border bg-card p-2 shadow-xs">
      <AgentOpsSidebar
        variant="classic"
        data={AGENT_OPS_CLASSIC_DATA}
        defaultActiveId="release-guard"
        label="智能体运维侧边栏（Classic 风格）"
        onActiveChange={(_, meta) => setActiveMeta(meta)}
      />
      <div aria-hidden="true" className="flex min-w-0 flex-1 flex-col px-7 py-6">
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {activeMeta.kind === "agent" ? "置顶智能体" : "云帆运维台"}
        </p>
        <h3 className="m-0 mt-1 text-lg leading-6 font-semibold tracking-tight text-foreground">
          {activeMeta.label}
        </h3>
        <div className="mt-6 flex flex-col gap-3">
          <span className="block h-2.5 w-[88%] rounded-full bg-secondary" />
          <span className="block h-2.5 w-[78%] rounded-full bg-secondary" />
          <span className="block h-2.5 w-[64%] rounded-full bg-secondary" />
        </div>
      </div>
    </div>
  );
}
