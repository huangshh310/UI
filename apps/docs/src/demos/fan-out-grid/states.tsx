"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { FanoutGrid, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildFanoutTasks, FANOUT_WORKERS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const SNAPSHOT_TASKS = buildFanoutTasks(5400, {});

export default function FanoutGridStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[792px] flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <FanoutGrid
        title="Fan-out"
        job="Enrich 240 leads"
        workers={FANOUT_WORKERS}
        now={5400}
        status={status}
        data={status === "success" ? SNAPSHOT_TASKS : undefined}
        error="无法连接任务分发器，请点击重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前队列尚未分发任何子任务" }}
      />
    </div>
  );
}
