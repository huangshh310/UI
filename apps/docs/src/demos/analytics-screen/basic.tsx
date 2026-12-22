"use client";

import { AnalyticsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { ANALYTICS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AnalyticsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AnalyticsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ANALYTICS_SAMPLE_DATA}
        onPeriodChange={(periodId) => setLastEvent(`切换分析周期：${periodId}`)}
        onExportReport={(payload) =>
          setLastEvent(
            `导出分析报表（周期=${payload.period} · 渠道=${payload.channelId ?? "全部"}）`,
          )
        }
        onSelectChannel={(channel) =>
          setLastEvent(channel ? `按渠道筛选：${channel.name}` : "已清除渠道筛选，查看全部产品")
        }
        onSelectProduct={(product) =>
          setLastEvent(`选中产品：「${product.name}」（营收 ¥${product.revenue}）`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
