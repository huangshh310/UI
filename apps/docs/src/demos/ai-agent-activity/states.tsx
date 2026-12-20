"use client";

import { AiAgentActivity, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_ACTIVITIES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiAgentActivityStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiAgentActivity
        title="构建轨迹"
        agentName="UI Agent"
        status={status}
        data={status === "success" ? BASIC_ACTIVITIES : undefined}
        error="轨迹日志流连接超时，请重试。"
        onRetry={() => setStatus("success")}
        onRefresh={() => setStatus("loading")}
        labels={{ empty: "本次会话尚未触发工具调用" }}
      />
    </div>
  );
}
