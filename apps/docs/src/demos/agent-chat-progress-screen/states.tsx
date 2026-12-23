"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentChatProgressScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_CHAT_PROGRESS_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentChatProgressScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="内嵌进度对话屏数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentChatProgressScreen
        status={status}
        data={status === "success" ? AGENT_CHAT_PROGRESS_SAMPLE_DATA : undefined}
        error="执行进度流同步中断，请检查任务调度连接后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
