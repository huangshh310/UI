"use client";

import { TaskBoard } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TASK_BOARD_SAMPLE_DATA } from "./data";

const STATES: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "成功" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function TaskBoardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4">
      <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-secondary/70 p-1">
        {STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={status === item.id}
            onClick={() => setStatus(item.id)}
            className={`cursor-pointer rounded-md border-0 px-2.5 py-1 text-xs font-medium transition-colors ${
              status === item.id
                ? "bg-card text-foreground shadow-xs"
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <TaskBoard
        data={
          status === "empty" ? { ...TASK_BOARD_SAMPLE_DATA, tasks: [] } : TASK_BOARD_SAMPLE_DATA
        }
        status={status}
        error="迭代看板接口响应超时，请点击重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
