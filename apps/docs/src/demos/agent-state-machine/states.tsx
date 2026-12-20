"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentStateMachine, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_MACHINE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentStateMachineStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[680px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentStateMachine
        className="w-full"
        title="发布状态机"
        status={status}
        data={status === "success" ? SAMPLE_MACHINE_DATA : undefined}
        error="工作流引擎响应超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前流程尚未定义任何状态节点" }}
      />
    </div>
  );
}
