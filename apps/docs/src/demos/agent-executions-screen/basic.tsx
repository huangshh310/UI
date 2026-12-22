"use client";

import { AgentExecutionsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_EXECUTIONS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentExecutionsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentExecutionsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_EXECUTIONS_SAMPLE_DATA}
        defaultSelectedRunId="exec-402"
        onStatusFilterChange={(status) => setLastEvent(`切换运行状态筛选：${status}`)}
        onSelectRun={(run) => setLastEvent(`查看运行上下文：${run.id} · ${run.title}`)}
        onApproveRun={(run) => setLastEvent(`已批准运行：${run.id}（${run.title}）`)}
        onRetryRun={(run) => setLastEvent(`已重新触发运行：${run.id}（${run.title}）`)}
        onFollowRun={(run, following) =>
          setLastEvent(`${following ? "已追踪关注" : "已取消关注"}：${run.id}（${run.title}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
