"use client";

import { AgentUsageScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_USAGE_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentUsageScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentUsageScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_USAGE_SAMPLE_DATA}
        onBreakdownTabChange={(tab) =>
          setLastEvent(`已切换分摊维度：${tab === "project" ? "按项目" : "按模型"}`)
        }
        onUpdateBudget={(nextLimit) => setLastEvent(`已更新月度预算上限：$${nextLimit}`)}
        onSelectAllocation={(item, dimension) =>
          setLastEvent(
            `已选中${dimension === "project" ? "项目" : "模型"}「${item.name}」（$${item.spend.toFixed(2)}）`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
