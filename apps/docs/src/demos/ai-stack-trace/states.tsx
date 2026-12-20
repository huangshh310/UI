"use client";

import { AiStackTrace, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_STACK_TRACE } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function AiStackTraceStatesDemo() {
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
      <AiStackTrace
        title="接口诊断堆栈"
        status={status}
        data={status === "success" ? SAMPLE_STACK_TRACE : undefined}
        error="无法连接日志检索服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "最近一次执行未捕获异常堆栈" }}
      />
    </div>
  );
}
