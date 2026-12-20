"use client";

import { Kanban, type KanbanCardItem } from "@matt-ui/ui";
import { FRAME_COLUMNS, FRAME_TASKS } from "./data";

const CATEGORY_TONE: Record<string, string> = {
  设计: "bg-info/12 text-info dark:bg-info/16",
  工程: "bg-warning/14 text-warning dark:bg-warning/16",
  测试: "bg-success/14 text-success dark:bg-success/16",
  后端: "bg-muted text-foreground/85",
  前端: "bg-destructive/12 text-destructive dark:bg-destructive/15",
};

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
        defaultData={{ columns: FRAME_COLUMNS, items: FRAME_TASKS }}
        variant="frame"
        countAlign="end"
        renderCard={CategoryCard}
      />
    </div>
  );
}
