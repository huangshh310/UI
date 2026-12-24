"use client";

import { ResearchSidebar } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { RESEARCH_SIDEBAR_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常数据" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function ResearchSidebarStatesDemo() {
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
      <div className="flex h-[620px] justify-center rounded-2xl border border-border/70 bg-card p-3">
        <ResearchSidebar
          data={
            status === "empty"
              ? { brand: { name: "深研工作台" }, nav: [] }
              : RESEARCH_SIDEBAR_SAMPLE_DATA
          }
          status={status}
          error={status === "error" ? "文献索引服务响应超时，请重试。" : undefined}
          onRetry={() => setStatus("success")}
          defaultDeepResearch
          label="研究知识库侧边栏（状态示例）"
        />
      </div>
    </div>
  );
}
