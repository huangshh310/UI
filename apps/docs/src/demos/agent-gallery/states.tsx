"use client";

import { AgentGallery } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { AGENT_GALLERY_SAMPLE_DATA } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常画廊" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空列表" },
  { id: "error", label: "加载失败" },
];

export default function AgentGalleryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4">
      <div className="flex flex-wrap gap-2">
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
      <AgentGallery
        data={status === "empty" ? { items: [] } : AGENT_GALLERY_SAMPLE_DATA}
        status={status}
        error={status === "error" ? "智能体配置中心响应超时，请点击重试。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
