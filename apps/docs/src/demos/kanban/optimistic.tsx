"use client";

import { useState } from "react";
import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "todo", title: "待处理" },
  { id: "doing", title: "进行中" },
  { id: "done", title: "已完成" },
];

const INITIAL_ITEMS: KanbanCardItem[] = [
  { id: "op-1", columnId: "todo", title: "同步服务端排序接口", priority: "high" },
  { id: "op-2", columnId: "todo", title: "增加断网重试提示", priority: "medium" },
  { id: "op-3", columnId: "doing", title: "校验并发冲突回滚", priority: "high" },
  { id: "op-4", columnId: "done", title: "接入本地乐观状态快照", priority: "low" },
];

export default function KanbanOptimisticDemo() {
  const [items, setItems] = useState<KanbanCardItem[]>(INITIAL_ITEMS);
  const [simulateError, setSimulateError] = useState(false);
  const [notice, setNotice] = useState("拖拽或用方向键移动卡片，体验乐观更新与失败回滚。");

  const handleItemsChange = (next: KanbanCardItem[]) => {
    const snapshot = items;
    setItems(next);
    if (simulateError) {
      setNotice("模拟接口保存失败，已自动回滚至上一次状态。");
      setTimeout(() => setItems(snapshot), 450);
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
      <Kanban columns={COLUMNS} items={items} onItemsChange={handleItemsChange} size="compact" />
    </div>
  );
}
