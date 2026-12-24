"use client";

import { AgentOpsSidebar } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_OPS_SAMPLE_DATA } from "./data";

const STATES: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "成功" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function AgentOpsSidebarStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
      <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-secondary/70 p-1">
        {STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={status === item.id}
            onClick={() => setStatus(item.id)}
            className={`cursor-pointer rounded-md border-0 px-2.5 py-1 text-xs font-medium transition-colors ${
              status === item.id
                ? "bg-card text-foreground shadow-xs"
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="h-[648px] w-fit">
        <AgentOpsSidebar
          data={
            status === "empty"
              ? { workspace: { name: "星枢工作台" }, navItems: [], pinnedAgents: [] }
              : AGENT_OPS_SAMPLE_DATA
          }
          status={status}
          error="智能体运维控制面同步超时，请重试。"
          onRetry={() => setStatus("success")}
          label="智能体运维侧边栏（状态切换）"
        />
      </div>
    </div>
  );
}
