"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentRoadmap, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_LANES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentRoadmapStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[804px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentRoadmap
        className="w-full"
        title="六月发布计划"
        from="2026-06-01"
        to="2026-06-26"
        today="2026-06-12"
        status={status}
        data={status === "success" ? RELEASE_LANES : undefined}
        error="排期服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有排期任务" }}
      />
    </div>
  );
}
