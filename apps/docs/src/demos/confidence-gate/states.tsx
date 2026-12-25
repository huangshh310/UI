"use client";

import { ConfidenceGate } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { CONFIDENCE_GATE_SAMPLE_DATA } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "加载失败" },
];

export default function ConfidenceGateStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {STATUS_OPTIONS.map((item) => (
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
      <ConfidenceGate
        data={status === "empty" ? undefined : CONFIDENCE_GATE_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "置信度门禁指标拉取超时，请点击重试恢复连接。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
