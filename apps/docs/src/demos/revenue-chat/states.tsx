"use client";

import { RevenueChat } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { REVENUE_CHAT_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常对话" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空白起始" },
  { id: "error", label: "加载失败" },
];

export default function RevenueChatStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {STATUS_ITEMS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={status === item.id ? "primary" : "outline"}
            onClick={() => setStatus(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <RevenueChat
        data={status === "empty" ? { turns: [] } : REVENUE_CHAT_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "营收分析引擎连接超时，请点击重试。" : undefined}
        onRetry={() => setStatus("success")}
        className="h-[640px]"
      />
    </div>
  );
}
