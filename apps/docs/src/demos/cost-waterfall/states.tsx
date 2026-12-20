"use client";

import { CostWaterfall, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { formatUsd, SAMPLE_WATERFALL_DATA } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function CostWaterfallStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[756px] flex-col items-center gap-3">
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
      <CostWaterfall
        title="运行开销"
        task="模型 API 计费对比报告"
        status={status}
        data={status === "success" ? SAMPLE_WATERFALL_DATA : undefined}
        formatValue={formatUsd}
        error="调用追踪接口超时，请点击重试重新拉取。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次运行尚未产生模型或工具调用记录" }}
      />
    </div>
  );
}
