"use client";

import { LiveSession } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { LIVE_SESSION_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常会话" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function LiveSessionStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-3">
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
      <LiveSession
        data={status === "empty" ? undefined : LIVE_SESSION_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "多智能体协同通道断开，请重试同步。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
