"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentsRoadmapScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENTS_ROADMAP_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentsRoadmapScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="多智能体路线图数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentsRoadmapScreen
        status={status}
        data={status === "success" ? AGENTS_ROADMAP_SAMPLE_DATA : undefined}
        error="多智能体排期计划拉取失败，请检查编排服务状态。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
