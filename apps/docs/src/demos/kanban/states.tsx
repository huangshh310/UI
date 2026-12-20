"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { Kanban, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { OPTIMISTIC_COLUMNS, OPTIMISTIC_ITEMS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function KanbanStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full max-w-4xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <Kanban
        aria-label="迭代看板"
        status={status}
        data={
          status === "success"
            ? { columns: OPTIMISTIC_COLUMNS, items: OPTIMISTIC_ITEMS }
            : undefined
        }
        error="看板服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有配置泳道" }}
        size="compact"
      />
    </div>
  );
}
