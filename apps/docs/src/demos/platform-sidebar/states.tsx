"use client";

import { PlatformSidebar } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { PLATFORM_SIDEBAR_SAMPLE_DATA } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function PlatformSidebarStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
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
      <div className="flex h-[620px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <PlatformSidebar
          data={
            status === "empty"
              ? { workspace: { name: "智算云平台" }, nav: [] }
              : PLATFORM_SIDEBAR_SAMPLE_DATA
          }
          status={status}
          error={status === "error" ? "控制面集群状态拉取失败，请稍后重试。" : undefined}
          onRetry={() => setStatus("success")}
          label="AI 平台侧边栏（状态示例）"
        />
      </div>
    </div>
  );
}
