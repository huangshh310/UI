"use client";

import { DelegateBoard, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DELEGATE_AGENTS, DELEGATE_TASKS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DelegateBoardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  const [tasks, setTasks] = useState(DELEGATE_TASKS);

  return (
    <div className="mx-auto grid w-full max-w-[756px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DelegateBoard
        title="发布任务分配"
        status={status}
        data={status === "success" ? { agents: DELEGATE_AGENTS, tasks } : undefined}
        error="智能体调度中心暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onAssign={(taskId, agentId) =>
          setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, agentId } : t)))
        }
        labels={{ empty: "当前队列中没有待分配任务" }}
      />
    </div>
  );
}
