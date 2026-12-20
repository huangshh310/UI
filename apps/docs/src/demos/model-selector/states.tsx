"use client";

import { Button, type DataStatus, ModelSelector } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_MODELS } from "./data";

const STATES: { id: DataStatus; label: string }[] = [
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误态" },
  { id: "success", label: "成功" },
];

export default function ModelSelectorStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex flex-col items-start gap-3">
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
      <ModelSelector
        data={status === "success" ? DEMO_MODELS : undefined}
        status={status}
        error="无法获取模型目录，请检查网关鉴权配置"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
