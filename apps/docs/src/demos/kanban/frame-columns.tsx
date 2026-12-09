"use client";

import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "todo", title: "待处理", icon: <Circle className="size-3.5" /> },
  { id: "doing", title: "进行中", icon: <CircleDot className="size-3.5" /> },
  { id: "done", title: "已完成", icon: <CheckCircle2 className="size-3.5" /> },
];

const CATEGORY_TONE: Record<string, string> = {
  设计: "bg-info/12 text-info dark:bg-info/16",
  工程: "bg-warning/14 text-warning dark:bg-warning/16",
  测试: "bg-success/14 text-success dark:bg-success/16",
  后端: "bg-muted text-foreground/85",
  前端: "bg-destructive/12 text-destructive dark:bg-destructive/15",
};

const TASKS: KanbanCardItem[] = [
  { id: "f-1", columnId: "todo", title: "完善组件间距与圆角规范", tags: ["设计"] },
  { id: "f-2", columnId: "todo", title: "配置自动化构建缓存策略", tags: ["工程"] },
  { id: "f-3", columnId: "todo", title: "补充无障碍 Axe 端到端用例", tags: ["测试"] },
  { id: "f-4", columnId: "doing", title: "实现跨列与同列平滑拖放", tags: ["前端"] },
  { id: "f-5", columnId: "doing", title: "接入 Registry 元数据校验", tags: ["后端"] },
  { id: "f-6", columnId: "done", title: "确定多框架共享内核接口", tags: ["设计"] },
];

function CategoryCard(card: KanbanCardItem) {
  const tag = card.tags?.[0];
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-medium leading-snug text-foreground">{card.title}</span>
      {tag ? (
        <div>
          <span
            className={`inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ${CATEGORY_TONE[tag] ?? "bg-muted text-foreground"}`}
          >
            {tag}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default function KanbanFrameColumnsDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban
        columns={COLUMNS}
        defaultItems={TASKS}
        variant="frame"
        countAlign="end"
        renderCard={CategoryCard}
      />
    </div>
  );
}
