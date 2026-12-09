"use client";

import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { Kanban, type KanbanCardItem, type KanbanColumnItem } from "@matt-ui/ui";

const COLUMNS: KanbanColumnItem[] = [
  { id: "planned", title: "规划中", tone: "info", showDot: true },
  { id: "building", title: "构建中", tone: "warning", showDot: true },
  { id: "shipped", title: "已发布", tone: "success", showDot: true },
];

const INITIAL_ITEMS: KanbanCardItem[] = [
  {
    id: "r-1",
    columnId: "planned",
    title: "可视化主题 Token 编辑器",
    summary: "支持在线微调色彩与圆角并一键导出 CSS 变量。",
    progress: 15,
    votes: 42,
  },
  {
    id: "r-2",
    columnId: "planned",
    title: "命令面板快捷键自定义",
    summary: "允许宿主应用覆写全局唤起热键与命令分组。",
    progress: 20,
    votes: 28,
  },
  {
    id: "r-3",
    columnId: "building",
    title: "Web Components 跨框架对齐",
    summary: "同步核心交互控件的 Light DOM 表单参与能力。",
    progress: 68,
    votes: 64,
  },
  {
    id: "r-4",
    columnId: "shipped",
    title: "多视图事件日程与甘特图",
    summary: "零第三方日期库依赖，完整支持双主题无障碍校验。",
    progress: 100,
    votes: 91,
  },
];

function RoadmapCardContent({
  card,
  onUpvote,
}: {
  card: KanbanCardItem;
  onUpvote: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="space-y-1">
        <p className="m-0 text-[13px] font-semibold leading-snug text-foreground">{card.title}</p>
        {card.summary ? (
          <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {card.summary}
          </p>
        ) : null}
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <span
          style={{ width: `${card.progress ?? 0}%` }}
          className="block h-full rounded-full bg-foreground"
        />
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="font-mono tabular-nums">{card.progress ?? 0}% 已完成</span>
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            onUpvote(card.id);
          }}
          aria-label={`为「${card.title}」投票，当前 ${card.votes ?? 0} 票`}
          className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowUp className="size-3" aria-hidden="true" />
          {card.votes ?? 0}
        </button>
      </div>
    </div>
  );
}

export default function KanbanRoadmapDemo() {
  const [items, setItems] = useState<KanbanCardItem[]>(INITIAL_ITEMS);
  const upvote = (id: string) =>
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, votes: (item.votes ?? 0) + 1 } : item)),
    );

  return (
    <div className="w-full max-w-4xl">
      <Kanban
        columns={COLUMNS}
        items={items}
        onItemsChange={setItems}
        variant="frame"
        countAlign="end"
        renderCard={(card) => <RoadmapCardContent card={card} onUpvote={upvote} />}
      />
    </div>
  );
}
