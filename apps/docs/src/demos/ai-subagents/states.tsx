"use client";

import { AiSubagents, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RUNNING_SUBAGENTS } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function AiSubagentsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {STATUS_OPTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={status === item.value}
            onClick={() => setStatus(item.value)}
            className={`cursor-pointer rounded-full border border-solid px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              status === item.value
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <AiSubagents
        status={status}
        data={status === "success" ? RUNNING_SUBAGENTS : undefined}
        elapsed="1.4s"
        error="无法连接子代理调度中心，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有活跃的子代理任务" }}
      />
    </div>
  );
}
