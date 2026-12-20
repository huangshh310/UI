"use client";

import { SegmentedControl, ToolAccessMap } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TOOL_ACCESS_BASIC_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ToolAccessMapStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[46rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ToolAccessMap
        title="多智能体工具授权地图"
        status={status}
        data={status === "success" ? TOOL_ACCESS_BASIC_DATA : undefined}
        error="工具权限策略加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前工作区尚未配置智能体权限" }}
      />
    </div>
  );
}
