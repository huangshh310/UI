"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentInbox, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildInboxTasks } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentInboxStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  const [tasks] = useState(() => buildInboxTasks(Date.now()));

  return (
    <div className="grid w-full max-w-5xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentInbox
        className="w-full"
        title="收件箱状态"
        status={status}
        data={status === "success" ? tasks : undefined}
        error="任务服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "收件箱已清空，没有等待处理的任务" }}
      />
    </div>
  );
}
