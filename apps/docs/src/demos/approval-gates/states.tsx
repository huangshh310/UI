"use client";

import { ApprovalGates, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PRICING_RELEASE_GATES } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function ApprovalGatesStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-3">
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
      <ApprovalGates
        title="发布审批"
        task="上线新价格页"
        live
        status={status}
        data={status === "success" ? PRICING_RELEASE_GATES : undefined}
        error="无法加载审批请求队列，请稍后重试。"
        onRetry={() => setStatus("success")}
        onDecide={() => undefined}
        labels={{ empty: "当前运行没有待审批记录" }}
      />
    </div>
  );
}
