"use client";

import { useState } from "react";
import { Kanban, type KanbanData } from "@matt-ui/ui";
import { OPTIMISTIC_COLUMNS, OPTIMISTIC_ITEMS } from "./data";

export default function KanbanOptimisticDemo() {
  const [board, setBoard] = useState<KanbanData>({
    columns: OPTIMISTIC_COLUMNS,
    items: OPTIMISTIC_ITEMS,
  });
  const [simulateError, setSimulateError] = useState(false);
  const [notice, setNotice] = useState("拖拽或用方向键移动卡片，体验乐观更新与失败回滚。");

  const handleDataChange = (next: KanbanData) => {
    const snapshot = board;
    setBoard(next);
    if (simulateError) {
      setNotice("模拟接口保存失败，已自动回滚至上一次状态。");
      setTimeout(() => setBoard(snapshot), 450);
    } else {
      setNotice("已乐观提交最新排序状态。");
    }
  };

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{notice}</span>
        <button
          type="button"
          aria-pressed={simulateError}
          onClick={() => setSimulateError((v) => !v)}
          className={
            simulateError
              ? "rounded-lg border border-destructive/40 bg-destructive/12 px-2.5 py-1 font-medium text-destructive"
              : "rounded-lg border border-border bg-card px-2.5 py-1 font-medium text-foreground hover:bg-muted"
          }
        >
          {simulateError ? "已开启：模拟保存失败" : "开启模拟保存失败"}
        </button>
      </div>
      <Kanban data={board} onDataChange={handleDataChange} size="compact" />
    </div>
  );
}
