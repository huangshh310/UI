"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentChatRailScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_CHAT_RAIL_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentChatRailScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="双侧边栏对话屏数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentChatRailScreen
        status={status}
        data={status === "success" ? AGENT_CHAT_RAIL_SAMPLE_DATA : undefined}
        error="会话索引与检索来源拉取失败，请检查服务状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
