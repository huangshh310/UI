"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentWorkbench, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { WORKBENCH_SUMMARY } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentWorkbenchStates() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-[804px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentWorkbench
        title="周报工作台"
        status={status}
        data={status === "success" ? WORKBENCH_SUMMARY : undefined}
        error="运行记录服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "智能体还没有开始处理请求" }}
      />
    </div>
  );
}
