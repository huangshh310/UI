"use client";

import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "backlog", title: "待规划" },
  { id: "in-progress", title: "进行中" },
  { id: "done", title: "已完成" },
];

const INITIAL_TASKS: KanbanCardItem[] = [
  {
    id: "k-1",
    columnId: "backlog",
    title: "接入身份认证流程",
    priority: "high",
    assignee: "林砚",
    meta: "1月10日",
  },
  {
    id: "k-2",
    columnId: "backlog",
    title: "编写核心 API 接口文档",
    priority: "medium",
    assignee: "周白",
    meta: "1月15日",
  },
  {
    id: "k-3",
    columnId: "backlog",
    title: "补齐组件交互单元测试",
    priority: "low",
    assignee: "陈松",
    meta: "1月20日",
  },
  {
    id: "k-4",
    columnId: "in-progress",
    title: "统一设计系统语义 Token",
    priority: "high",
    assignee: "许青",
    meta: "8月25日",
  },
  {
    id: "k-5",
    columnId: "in-progress",
    title: "实现暗黑模式主题切换",
    priority: "medium",
    assignee: "沈陶",
    meta: "8月25日",
  },
  {
    id: "k-6",
    columnId: "done",
    title: "搭建工作区工程骨架",
    priority: "high",
    assignee: "林砚",
    meta: "9月25日",
  },
  {
    id: "k-7",
    columnId: "done",
    title: "完成首次仓库初始化",
    priority: "low",
    assignee: "周白",
    meta: "9月20日",
  },
];

export default function KanbanBasicDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban columns={COLUMNS} defaultItems={INITIAL_TASKS} />
    </div>
  );
}
