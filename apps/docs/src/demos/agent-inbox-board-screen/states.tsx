"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentInboxBoardScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_INBOX_BOARD_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentInboxBoardScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="智能体任务看板数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentInboxBoardScreen
        status={status}
        data={status === "success" ? AGENT_INBOX_BOARD_SAMPLE_DATA : undefined}
        error="后台任务看板数据拉取超时，请检查调度队列服务连接后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
