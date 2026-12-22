"use client";

import { AiChatSpendScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, SPEND_SCREEN_SAMPLE_DATA } from "./data";

export default function AiChatSpendScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AiChatSpendScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={SPEND_SCREEN_SAMPLE_DATA}
        onBreakdownByChange={(dim) => setLastEvent(`切换开销占比维度：${dim}`)}
        onLeversChange={(levers) =>
          setLastEvent(
            `沙盘参数更新：路由 ${levers.routingRatio}% · 缓存 ${levers.cacheHitRate}% · 批处理 ${levers.batchEnabled ? `${levers.batchRatio}%` : "关闭"}`,
          )
        }
        onApplyPlan={({ result }) =>
          setLastEvent(
            `已应用方案：预计月省 ¥${result.monthlySavings.toLocaleString()}（降幅 ${result.savingsPercent.toFixed(1)}%）`,
          )
        }
        onResetLevers={() => setLastEvent("已重置三杠杆沙盘至推荐默认值")}
        onSendPrompt={(prompt) => setLastEvent(`已发送成本追问：${prompt}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
