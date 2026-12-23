"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { KanbanBoardScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { KANBAN_BOARD_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function KanbanBoardScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="任务看板数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <KanbanBoardScreen
        status={status}
        data={status === "success" ? KANBAN_BOARD_SAMPLE_DATA : undefined}
        error="迭代任务清单加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
