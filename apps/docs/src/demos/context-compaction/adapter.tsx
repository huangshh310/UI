"use client";

import { ContextCompaction } from "@matt-ui/ui";
import { SESSION_TRACE_RESPONSE, toContextCompactionData } from "./data";

export default function ContextCompactionAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[460px]">
      <ContextCompaction
        title="定时任务排查"
        data={SESSION_TRACE_RESPONSE}
        adapter={toContextCompactionData}
        formatValue={(tokens) =>
          tokens >= 1000 ? `${(tokens / 1000).toFixed(1)}K` : String(tokens)
        }
        onCompact={() => {}}
        labels={{
          meterAria: "上下文用量",
          ofLimit: (limit) => `/ ${limit}`,
          remainingAndThreshold: (remaining, threshold) => `剩余 ${remaining} · 阈值 ${threshold}`,
          compactNow: "立即压缩",
          legend: {
            user: "用户",
            assistant: "助手",
            tool: "工具",
            file: "文件",
            summary: "摘要",
          },
        }}
      />
    </div>
  );
}
