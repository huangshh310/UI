"use client";

import { AutomationSidebar } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { AUTOMATION_SIDEBAR_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function AutomationSidebarStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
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
      <div className="flex h-[580px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <AutomationSidebar
          data={
            status === "empty"
              ? { workspace: { name: "星流自动化" }, nav: [] }
              : AUTOMATION_SIDEBAR_SAMPLE_DATA
          }
          status={status}
          error={status === "error" ? "工作流调度服务连接超时，请稍后重试。" : undefined}
          onRetry={() => setStatus("success")}
          label="自动化工作流侧边栏（状态示例）"
        />
      </div>
    </div>
  );
}
