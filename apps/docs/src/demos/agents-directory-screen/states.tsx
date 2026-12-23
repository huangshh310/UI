"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentsDirectoryScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENTS_DIRECTORY_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AgentsDirectoryScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="团队智能体目录数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AgentsDirectoryScreen
        status={status}
        data={status === "success" ? AGENTS_DIRECTORY_SAMPLE_DATA : undefined}
        error="智能体团队目录与配置快照拉取失败，请检查控制面服务后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
