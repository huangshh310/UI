"use client";

import { Button, type DataStatus, ModelRouter } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_ROUTER_DATA } from "./data";

const STATES: { id: DataStatus; label: string }[] = [
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误态" },
  { id: "success", label: "成功" },
];

export default function ModelRouterStates() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-3 py-2">
      <div className="flex flex-wrap gap-1.5">
        {STATES.map((item) => (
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
      <ModelRouter
        title="模型路由器"
        environment="chat-prod"
        data={status === "success" ? INITIAL_ROUTER_DATA : undefined}
        status={status}
        error="无法连接网关配置中心（503 Service Unavailable）"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
