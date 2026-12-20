"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiWorkspaceBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_THREADS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiWorkspaceBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiWorkspaceBlock
        className="w-full"
        title="AI 工程助手"
        status={status}
        data={status === "success" ? WORKSPACE_THREADS : undefined}
        error="会话服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onNewThread={() => setStatus("success")}
        labels={{ empty: "还没有对话，点击右上角新建" }}
      />
    </div>
  );
}
