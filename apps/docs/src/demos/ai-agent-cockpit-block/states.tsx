"use client";

import { AiAgentCockpitBlock, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_COCKPIT_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiAgentCockpitBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-4xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiAgentCockpitBlock
        title="多模态智能体驾驶舱"
        subtitle="标题栏与模式切换在所有数据状态下保持可见。"
        status={status}
        data={status === "success" ? INITIAL_COCKPIT_DATA : undefined}
        error="智能体会话通道连接失败，请重试。"
        onRetry={() => setStatus("success")}
        onRefresh={() => setStatus("loading")}
        onRunPrompt={() => {}}
        labels={{ empty: "当前尚未建立智能体会话" }}
      />
    </div>
  );
}
