"use client";

import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "scope", title: "需求梳理", description: "正在拆解边界与验收条件" },
  { id: "build", title: "研发交付", description: "编码实现与联调验证" },
  { id: "ship", title: "已上线", description: "完成验收并同步文档" },
];

const TASKS: KanbanCardItem[] = [
  { id: "s-1", columnId: "scope", title: "梳理甘特图按月刻度算法", assignee: "林砚", progress: 25 },
  {
    id: "s-2",
    columnId: "scope",
    title: "设计日程日历议程视图结构",
    assignee: "许青",
    progress: 40,
  },
  { id: "s-3", columnId: "build", title: "封装多条件筛选胶囊组件", assignee: "周白", progress: 70 },
  {
    id: "s-4",
    columnId: "build",
    title: "完善代码高亮与 Diff 行标注",
    assignee: "沈陶",
    progress: 85,
  },
  {
    id: "s-5",
    columnId: "ship",
    title: "发布轮播与缩略图联动原语",
    assignee: "陈松",
    progress: 100,
  },
];

function ProgressCard(card: KanbanCardItem) {
  const pct = card.progress ?? 0;
  const initial = card.assignee?.slice(0, 1) ?? "";
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] font-medium leading-snug text-foreground">{card.title}</span>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <span style={{ width: `${pct}%` }} className="block h-full rounded-full bg-foreground" />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex size-4.5 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-foreground">
            {initial}
          </span>
          <span>{card.assignee}</span>
        </span>
        <span className="font-mono text-[11px] tabular-nums">{pct}%</span>
      </div>
    </div>
  );
}

export default function KanbanStackedProgressDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban
        columns={COLUMNS}
        defaultItems={TASKS}
        variant="frame"
        countAlign="end"
        renderCard={ProgressCard}
      />
    </div>
  );
}
