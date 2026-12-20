"use client";

import { Button, type DataStatus, PermissionRequest } from "@matt-ui/ui";
import { useState } from "react";
import { PUSH_REQUEST } from "./data";

const STATES: { id: DataStatus; label: string }[] = [
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误态" },
  { id: "success", label: "成功" },
];

export default function PermissionRequestStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col gap-3">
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
      <PermissionRequest
        data={status === "success" ? PUSH_REQUEST : undefined}
        status={status}
        error="审批事件流拉取失败（408 Request Timeout）"
        onRetry={() => setStatus("success")}
        onDecisionChange={() => {}}
      />
    </div>
  );
}
