"use client";

import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "backlog", title: "待规划" },
  { id: "in-progress", title: "进行中" },
  { id: "done", title: "已完成" },
];

const TASKS: KanbanCardItem[] = [
  {
    id: "o-1",
    columnId: "backlog",
    title: "优化首屏字体加载策略",
    priority: "high",
    assignee: "林砚",
    meta: "2月04日",
  },
  {
    id: "o-2",
    columnId: "backlog",
    title: "梳理键盘焦点循环规则",
    priority: "medium",
    assignee: "周白",
    meta: "2月08日",
  },
  {
    id: "o-3",
    columnId: "in-progress",
    title: "重构拖拽排序事件流",
    priority: "high",
    assignee: "许青",
    meta: "2月12日",
  },
  {
    id: "o-4",
    columnId: "in-progress",
    title: "校对深色模式边框对比度",
    priority: "low",
    assignee: "沈陶",
    meta: "2月14日",
  },
  {
    id: "o-5",
    columnId: "done",
    title: "发布 CLI 源码分发脚本",
    priority: "medium",
    assignee: "陈松",
    meta: "2月01日",
  },
];

export default function KanbanOutlinedDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban columns={COLUMNS} defaultItems={TASKS} badgeStyle="outline" showPlaceholder={false} />
    </div>
  );
}
