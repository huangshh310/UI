"use client";

import { AiChatRevenueScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, REVENUE_SCREEN_SAMPLE_DATA } from "./data";

export default function AiChatRevenueScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AiChatRevenueScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={REVENUE_SCREEN_SAMPLE_DATA}
        onViewChange={(view) => setLastEvent(`已切换分析视角：${view}`)}
        onRangeChange={(range) => setLastEvent(`已筛选时间范围：${range}`)}
        onSelectPoint={(pt) => setLastEvent(`聚焦周期：${pt.period}（本期 ${pt.current}）`)}
        onSelectRegion={(region) =>
          setLastEvent(`下钻大区：${region.name}（占比 ${region.share}%）`)
        }
        onSendPrompt={(prompt, ctx) =>
          setLastEvent(`提交追问：${prompt} [${ctx.range}/${ctx.view}]`)
        }
        onExport={(view, range) => setLastEvent(`导出图表：${view} (${range})`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
