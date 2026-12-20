"use client";

import { Button, type DataStatus, PetriNet } from "@matt-ui/ui";
import { useState } from "react";
import { APPROVAL_GATE_DATA } from "./data";

const STATES: { id: DataStatus; label: string }[] = [
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误态" },
  { id: "success", label: "成功" },
];

export default function PetriNetStates() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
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
      <PetriNet
        title="发布编排网"
        data={status === "success" ? APPROVAL_GATE_DATA : undefined}
        status={status}
        error="工作流拓扑接口超时，请稍后重试"
        onRetry={() => setStatus("success")}
        onFire={() => {}}
      />
    </div>
  );
}
