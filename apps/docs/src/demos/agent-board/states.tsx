"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentBoard, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PROJECT_BOARD_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentBoardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[40rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentBoard
        title="智能体工作流看板"
        status={status}
        data={status === "success" ? PROJECT_BOARD_DATA : undefined}
        error="无法获取看板拓扑，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前工作区尚未配置智能体与项目" }}
      />
    </div>
  );
}
