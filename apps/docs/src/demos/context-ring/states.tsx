"use client";

import { ContextRing, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_RING_DATA } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function ContextRingStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <fieldset
        aria-label="数据状态"
        className="m-0 flex flex-wrap justify-center gap-1.5 border-0 p-0"
      >
        {STATUS_OPTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={status === item.value}
            onClick={() => setStatus(item.value)}
            className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {item.label}
          </button>
        ))}
      </fieldset>
      <div className="flex items-center gap-3 rounded-xl border border-solid border-border bg-card px-4 py-3">
        <ContextRing
          size={24}
          status={status}
          data={status === "success" ? SAMPLE_RING_DATA : undefined}
          error="上下文监控接口暂不可用"
          onRetry={() => setStatus("success")}
          labels={{ empty: "当前会话尚无用量统计" }}
        />
        <span className="text-xs text-muted-foreground">点击环形表盘查看当前状态的明细浮层</span>
      </div>
    </div>
  );
}
