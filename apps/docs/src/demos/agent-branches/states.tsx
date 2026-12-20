"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentBranches, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INDEX_UPDATE_BRANCHES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentBranchesStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-[48rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentBranches
        title="索引更新"
        status={status}
        data={status === "success" ? INDEX_UPDATE_BRANCHES : undefined}
        defaultPlaying={false}
        defaultTime={30}
        window={30}
        error="执行轨迹服务超时，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次运行未记录任何分支轨迹" }}
      />
    </div>
  );
}
