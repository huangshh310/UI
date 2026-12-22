"use client";

import { AgentAnalyticsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_ANALYTICS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentAnalyticsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentAnalyticsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_ANALYTICS_SAMPLE_DATA}
        onPeriodChange={(periodId) => setLastEvent(`已切换分析周期：${periodId}`)}
        onToggleModelFilter={(model) =>
          setLastEvent(model ? `已聚焦模型曲线并筛选：${model.name}` : "已恢复查看全部模型")
        }
        onSelectModel={(model) =>
          setLastEvent(`已选中模型：${model.name}（预估费用 $${model.costUsd.toFixed(2)}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
