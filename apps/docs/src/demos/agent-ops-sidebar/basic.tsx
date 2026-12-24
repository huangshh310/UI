"use client";

import { AgentOpsSidebar, type AgentOpsActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_OPS_SAMPLE_DATA } from "./data";

const SKELETON_GROUP_A = ["w-[92%]", "w-[84%]", "w-[88%]", "w-[60%]"] as const;
const SKELETON_GROUP_B = ["w-[90%]", "w-[76%]", "w-[82%]", "w-[48%]"] as const;

export default function AgentOpsSidebarBasicDemo() {
  const [activeMeta, setActiveMeta] = useState<AgentOpsActiveMeta>({
    kind: "agent",
    label: "线索分级助手",
  });

  return (
    <div className="mx-auto flex h-[648px] w-full max-w-[780px] gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-xs">
      <AgentOpsSidebar
        data={AGENT_OPS_SAMPLE_DATA}
        defaultActiveId="lead-qualifier"
        liveTicker
        label="智能体运维侧边栏（默认预览）"
        onActiveChange={(_, meta) => setActiveMeta(meta)}
      />
      <div
        aria-hidden="true"
        data-ops-preview-main=""
        className="flex min-w-0 flex-1 flex-col px-7 py-6"
      >
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {activeMeta.kind === "agent" ? "智能体目录" : "星枢工作台"}
        </p>
        <h3
          data-ops-preview-title=""
          className="m-0 mt-1 text-lg leading-6 font-semibold tracking-tight text-foreground"
        >
          {activeMeta.label}
        </h3>
        <div className="mt-6 flex flex-col gap-3">
          {SKELETON_GROUP_A.map((widthClass, idx) => (
            <span key={idx} className={`block h-2.5 rounded-full bg-secondary ${widthClass}`} />
          ))}
          <span className="block h-3" />
          {SKELETON_GROUP_B.map((widthClass, idx) => (
            <span key={idx} className={`block h-2.5 rounded-full bg-secondary ${widthClass}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
